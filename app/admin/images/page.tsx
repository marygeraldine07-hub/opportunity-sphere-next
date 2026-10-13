
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type OpportunityImage = {
  id: string | number;
  title: string;
  image_url: string | null;
  organization?: string | null;
};

type AuditStatus =
  | "not-scanned"
  | "missing"
  | "external-working"
  | "external-broken"
  | "internal-working"
  | "internal-broken"
  | "invalid";

type AuditRecord = OpportunityImage & {
  status: AuditStatus;
};

const OWN_DOMAIN = "opportunitysphere.com";
const STORAGE_BUCKET = "opportunity-images";
const MAX_FILE_SIZE = 100 * 1024;

function getImageHost(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

function isOwnedImage(url: string): boolean {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();

    if (
      host === OWN_DOMAIN ||
      host.endsWith(`.${OWN_DOMAIN}`)
    ) {
      return true;
    }

    // Images stored in this site's Supabase Storage bucket
    // are treated as owned images.
    return (
      host.endsWith(".supabase.co") &&
      parsed.pathname.includes(
        `/storage/v1/object/public/${STORAGE_BUCKET}/`
      )
    );
  } catch {
    return false;
  }
}

function checkImage(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    const image = new Image();
    let completed = false;

    const finish = (result: boolean) => {
      if (completed) return;
      completed = true;
      clearTimeout(timeout);
      image.onload = null;
      image.onerror = null;
      resolve(result);
    };

    const timeout = setTimeout(() => finish(false), 10000);

    image.onload = () => finish(true);
    image.onerror = () => finish(false);

    image.src = url;
  });
}

function getStatusLabel(status: AuditStatus): string {
  const labels: Record<AuditStatus, string> = {
    "not-scanned": "Not scanned",
    missing: "No image",
    "external-working": "External — loads",
    "external-broken": "External — failed to load",
    "internal-working": "Owned — loads",
    "internal-broken": "Owned — failed to load",
    invalid: "Invalid image URL",
  };

  return labels[status];
}

function getStatusStyle(status: AuditStatus): string {
  switch (status) {
    case "external-working":
      return "bg-amber-100 text-amber-800";
    case "external-broken":
    case "internal-broken":
    case "invalid":
      return "bg-red-100 text-red-800";
    case "internal-working":
      return "bg-green-100 text-green-800";
    case "missing":
      return "bg-slate-100 text-slate-700";
    default:
      return "bg-blue-100 text-blue-800";
  }
}

export default function AdminImageAuditPage() {
  const [records, setRecords] = useState<AuditRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [progress, setProgress] = useState("");

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    setMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        window.location.href = "/admin/login";
        return;
      }

      const { data, error } = await supabase
        .from("Opportunities")
        .select("id, title, image_url, organization")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setRecords(
        (data ?? []).map((item) => ({
          ...item,
          title: item.title || "Untitled opportunity",
          image_url: item.image_url || null,
          status: item.image_url ? "not-scanned" : "missing",
        }))
      );

      setSelectedIds([]);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not load opportunity images."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRecords();
  }, [fetchRecords]);

  const scanImages = async () => {
    setScanning(true);
    setMessage("");
    setErrorMessage("");
    setProgress("");
    setSelectedIds([]);

    const results: AuditRecord[] = [...records];
    const batchSize = 5;

    try {
      for (let start = 0; start < results.length; start += batchSize) {
        const batch = results.slice(start, start + batchSize);

        setProgress(
          `Checking ${Math.min(start + batch.length, results.length)} of ${results.length} images...`
        );

        await Promise.all(
          batch.map(async (record) => {
            if (!record.image_url) {
              record.status = "missing";
              return;
            }

            let parsed: URL;

            try {
              parsed = new URL(record.image_url);
            } catch {
              record.status = "invalid";
              return;
            }

            if (!["http:", "https:"].includes(parsed.protocol)) {
              record.status = "invalid";
              return;
            }

            const owned = isOwnedImage(record.image_url);
            const loaded = await checkImage(record.image_url);

            record.status = owned
              ? loaded
                ? "internal-working"
                : "internal-broken"
              : loaded
                ? "external-working"
                : "external-broken";
          })
        );

        setRecords([...results]);
      }

      const externalCount = results.filter(
        (item) =>
          item.status === "external-working" ||
          item.status === "external-broken"
      ).length;

      const brokenCount = results.filter(
        (item) =>
          item.status === "external-broken" ||
          item.status === "internal-broken" ||
          item.status === "invalid"
      ).length;

      setMessage(
        `Scan complete. ${externalCount} external image(s) and ${brokenCount} failed or invalid image(s) found.`
      );
    } catch {
      setErrorMessage("The scan could not be completed.");
    } finally {
      setScanning(false);
      setProgress("");
    }
  };

  const uploadReplacement = async (
    record: AuditRecord,
    file: File
  ) => {
    setErrorMessage("");
    setMessage("");

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please choose an image file.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setErrorMessage(
        "The image must be smaller than 100 KB. Compress it and try again."
      );
      return;
    }

    const recordKey = String(record.id);
    setUploadingId(recordKey);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error("Please sign in again.");

      const extension =
        file.name.split(".").pop()?.toLowerCase() || "jpg";

      const safeExtension = /^[a-z0-9]+$/.test(extension)
        ? extension
        : "jpg";

      const filePath =
        `opportunities/${recordKey}-${Date.now()}.${safeExtension}`;

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(filePath, file, {
          cacheControl: "31536000",
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from("Opportunities")
        .update({ image_url: publicUrl })
        .eq("id", record.id);

      if (updateError) {
        setErrorMessage(
          `The image uploaded, but the database update failed: ${updateError.message}. The uploaded file may need to be removed manually.`
        );
        return;
      }

      setRecords((current) =>
        current.map((item) =>
          item.id === record.id
            ? {
                ...item,
                image_url: publicUrl,
                status: "internal-working",
              }
            : item
        )
      );

      setMessage(`Replacement saved for "${record.title}".`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not replace the image."
      );
    } finally {
      setUploadingId(null);
    }
  };

  const toggleSelected = (id: string) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  const externalCount = records.filter(
    (item) =>
      item.status === "external-working" ||
      item.status === "external-broken"
  ).length;

  const brokenCount = records.filter(
    (item) =>
      item.status === "external-broken" ||
      item.status === "internal-broken" ||
      item.status === "invalid"
  ).length;

  const missingCount = records.filter(
    (item) => item.status === "missing"
  ).length;

  const filteredRecords = records.filter((record) => {
    const matchesSearch =
      !search ||
      `${record.title} ${record.organization ?? ""} ${record.image_url ?? ""}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "external" &&
        ["external-working", "external-broken"].includes(record.status)) ||
      (filter === "broken" &&
        ["external-broken", "internal-broken", "invalid"].includes(
          record.status
        )) ||
      (filter === "missing" && record.status === "missing") ||
      (filter === "owned" && record.status === "internal-working");

    return matchesSearch && matchesFilter;
  });

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 py-6 sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="text-xs font-bold tracking-widest text-blue-700">
              ADMINISTRATION
            </p>
            <h1 className="mt-2 text-2xl font-extrabold">
              Image Audit
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Review external, missing, and failed opportunity images.
            </p>
          </div>

          <Link
            href="/admin"
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { label: "Total records", value: records.length },
            { label: "External images", value: externalCount },
            { label: "Failed / invalid", value: brokenCount },
            { label: "Missing images", value: missingCount },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <p className="text-sm text-slate-600">{item.label}</p>
              <p className="mt-2 text-3xl font-extrabold">
                {loading ? "—" : item.value}
              </p>
            </div>
          ))}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="font-bold">Scan and review</h2>
          <p className="mt-1 text-sm text-slate-600">
            Scan the saved image URLs before replacing anything. External
            images are flagged for review, not automatically removed.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void scanImages()}
              disabled={loading || scanning || records.length === 0}
              className="rounded-lg bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              {scanning ? "Scanning..." : "Scan all images"}
            </button>

            <button
              type="button"
              onClick={() => void fetchRecords()}
              disabled={loading || scanning}
              className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
            >
              Reload records
            </button>
          </div>

          {progress && (
            <p className="mt-3 text-sm text-blue-700">{progress}</p>
          )}

          {message && (
            <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">
              {message}
            </p>
          )}

          {errorMessage && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">
              {errorMessage}
            </p>
          )}
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-5 md:flex-row">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title or image URL..."
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm"
            />

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm"
              aria-label="Filter image audit results"
            >
              <option value="all">All records</option>
              <option value="external">External images</option>
              <option value="broken">Failed or invalid</option>
              <option value="missing">Missing images</option>
              <option value="owned">Owned images that load</option>
            </select>
          </div>

          {loading ? (
            <p className="p-10 text-center text-sm text-slate-600">
              Loading images...
            </p>
          ) : records.length === 0 ? (
            <p className="p-10 text-center text-sm text-slate-600">
              No opportunity records found.
            </p>
          ) : filteredRecords.length === 0 ? (
            <p className="p-10 text-center text-sm text-slate-600">
              No records match this filter.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredRecords.map((record) => {
                const key = String(record.id);

                return (
                  <article
                    key={key}
                    className="flex flex-col gap-4 p-5 md:flex-row md:items-start"
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(key)}
                        onChange={() => toggleSelected(key)}
                        aria-label={`Select ${record.title}`}
                        className="mt-1 size-4"
                      />

                      <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                        {record.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={record.image_url}
                            alt=""
                            className="size-full object-contain"
                          />
                        ) : (
                          <span className="px-2 text-center text-xs text-slate-500">
                            No image
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold">{record.title}</h3>

                      {record.organization && (
                        <p className="mt-1 text-sm text-slate-600">
                          {record.organization}
                        </p>
                      )}

                      <span
                        className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(record.status)}`}
                      >
                        {getStatusLabel(record.status)}
                      </span>

                      {record.image_url && (
                        <>
                          <p className="mt-3 break-all text-xs text-slate-500">
                            Host: {getImageHost(record.image_url) || "Invalid URL"}
                          </p>
                          <a
                            href={record.image_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-block break-all text-xs font-semibold text-blue-700 underline"
                          >
                            Open current image
                          </a>
                        </>
                      )}

                      <div className="mt-4">
                        <label
                          htmlFor={`replace-${key}`}
                          className="inline-flex cursor-pointer rounded-lg border border-blue-200 px-4 py-2.5 text-sm font-bold text-blue-700 hover:bg-blue-50"
                        >
                          {uploadingId === key
                            ? "Uploading..."
                            : "Upload replacement"}
                        </label>

                        <input
                          id={`replace-${key}`}
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          className="hidden"
                          disabled={uploadingId !== null}
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            event.target.value = "";
                            if (file) {
                              void uploadReplacement(record, file);
                            }
                          }}
                        />

                        <p className="mt-1 text-xs text-slate-500">
                          JPG, PNG, WebP or GIF; maximum 100 KB.
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <p className="text-xs text-slate-500">
          Selected records: {selectedIds.length}. Selection is for review;
          replacements are saved individually after you upload a file.
        </p>
      </div>
    </main>
  );
}
