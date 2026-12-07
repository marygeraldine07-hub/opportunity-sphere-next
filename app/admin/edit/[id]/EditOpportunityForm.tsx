"use client";

import { supabase } from "@/lib/supabase";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";

const categories = [
  "Scholarship",
  "Job",
  "Internship",
  "Grant",
  "Conference",
  "Fellowship",
  "Competition",
  "Course & Training",
  "Study Abroad",
  "PhD & Research",
];

const fieldOptions = [
  "All Fields",
  "Agriculture & Agricultural Sciences",
  "Arts & Humanities",
  "Business & Management",
  "Computer Science & IT",
  "Education",
  "Engineering",
  "Environmental Sciences",
  "Health & Medical Sciences",
  "Law",
  "Life Sciences",
  "Natural Sciences",
  "Physical Sciences",
  "Social Sciences",
  "Economics",
  "Finance & Accounting",
  "Communication & Media",
  "Development Studies",
  "Political Science",
  "Psychology",
  "Mathematics & Statistics",
  "Architecture & Built Environment",
  "Other",
];

const studyLevelOptions = [
  "High School",
  "Undergraduate",
  "Diploma",
  "Postgraduate Diploma",
  "Honours",
  "Master's",
  "Graduate",
  "PhD",
  "Postdoctoral",
  "Professional",
  "Researchers",
  "Faculty & Academics",
  "All Levels",
  "Not Applicable",
];

const fundingOptions = [
  "Fully Funded",
  "Partially Funded",
  "Paid",
  "Unfunded",
];

const MAX_IMAGE_SIZE = 100 * 1024;
const MAX_ORIGINAL_IMAGE_SIZE = 10 * 1024 * 1024;

type PublicationAction = "published" | "scheduled" | "draft";

type OpportunityFormData = {
  title: string;
  organization: string;
  category: string[];
  country: string;
  field: string[];
  study_level: string[];
  funding: string;
  deadline: string;
  description: string;
  application_link: string;
  image_url: string;
  featured: boolean;
};

const initialFormData: OpportunityFormData = {
  title: "",
  organization: "",
  category: [],
  country: "",
  field: [],
  study_level: [],
  funding: "",
  deadline: "",
  description: "",
  application_link: "",
  image_url: "",
  featured: false,
};

function cleanStudyLevels(value: unknown): string[] {
  if (value === null || value === undefined || value === "") {
    return [];
  }

  let result: unknown = value;

  if (Array.isArray(result)) {
    result = result.flat(Infinity);
  }

  if (typeof result !== "string") {
    if (Array.isArray(result)) {
      return result
        .map((item: unknown) => String(item).trim())
        .filter((item: string) => Boolean(item));
    }

    result = String(result);
  }

  let text: string = String(result);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const trimmed = text.trim();

    if (!trimmed.startsWith("[") && !trimmed.startsWith('"')) {
      break;
    }

    try {
      const parsed: unknown = JSON.parse(trimmed);

      if (Array.isArray(parsed)) {
        text = parsed
          .flat(Infinity)
          .map((item: unknown) => String(item))
          .join(", ");
      } else if (typeof parsed === "string") {
        text = parsed;
      } else {
        text = String(parsed);
      }
    } catch {
      break;
    }
  }

  return text
    .replace(/[\[\]"\\]/g, "")
    .split(",")
    .map((item: string) => item.trim())
    .filter((item: string) => Boolean(item));
}

function normalizeStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .filter((item): item is string => typeof item === "string")
      .map((item: string) => item.trim())
      .filter((item: string) => Boolean(item));
  }

  if (typeof value === "string" && value.trim()) {
    return [value.trim()];
  }

  return [];
}

function formatDeadline(value: unknown): string {
  if (!value) {
    return "";
  }

  const text = String(value);

  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return text;
  }

  const date = new Date(text);

  if (!Number.isNaN(date.getTime())) {
    return date.toISOString().slice(0, 10);
  }

  return text.slice(0, 10);
}

/**
 * Converts a database UTC timestamp into a datetime-local value
 * using Nigeria's local time zone.
 */
function formatNigeriaDateTime(value: string | null | undefined): string {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const getPart = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  const year = getPart("year");
  const month = getPart("month");
  const day = getPart("day");
  const hour = getPart("hour");
  const minute = getPart("minute");

  if (!year || !month || !day || !hour || !minute) {
    return "";
  }

  return `${year}-${month}-${day}T${hour}:${minute}`;
}

/**
 * Converts a datetime-local value into a UTC ISO timestamp.
 * The selected time is explicitly interpreted as Nigeria time (UTC+1).
 */
function convertNigeriaTimeToUTC(value: string): string | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(`${value}:00+01:00`);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  // Verify that the entered calendar date and time are valid.
  const nigeriaDate = formatNigeriaDateTime(date.toISOString());

  if (nigeriaDate !== value) {
    return null;
  }

  return date.toISOString();
}

function createCanvasBlob(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Unable to compress the image."));
          return;
        }

        resolve(blob);
      },
      "image/webp",
      quality,
    );
  });
}

async function compressImage(file: File): Promise<File> {
  const objectUrl = URL.createObjectURL(file);
  const image = new Image();

  try {
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () =>
        reject(new Error("Unable to read this image file."));
      image.src = objectUrl;
    });

    let width = image.naturalWidth;
    let height = image.naturalHeight;

    if (!width || !height) {
      throw new Error("The selected image has invalid dimensions.");
    }

    const initialScale = Math.min(1, 1200 / width, 1200 / height);

    width = Math.max(1, Math.round(width * initialScale));
    height = Math.max(1, Math.round(height * initialScale));

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Your browser could not process this image.");
    }

    const qualityLevels = [0.82, 0.72, 0.62, 0.52, 0.42];

    for (
      let dimensionAttempt = 0;
      dimensionAttempt < 12;
      dimensionAttempt += 1
    ) {
      canvas.width = width;
      canvas.height = height;

      context.clearRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);

      for (const quality of qualityLevels) {
        const blob = await createCanvasBlob(canvas, quality);

        if (blob.size <= MAX_IMAGE_SIZE) {
          return new File(
            [blob],
            `opportunity-${Date.now()}.webp`,
            { type: "image/webp" },
          );
        }
      }

      width = Math.max(1, Math.round(width * 0.8));
      height = Math.max(1, Math.round(height * 0.8));
    }

    throw new Error(
      "This image could not be compressed to 100 KB. Please choose a simpler or smaller image.",
    );
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export default function EditOpportunityForm({
  id,
}: {
  id: string;
}) {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const [publicationAction, setPublicationAction] =
    useState<PublicationAction>("published");

  const [publishAtLocal, setPublishAtLocal] = useState("");

  const previewObjectUrl = useRef<string | null>(null);

  const [formData, setFormData] =
    useState<OpportunityFormData>(initialFormData);

  const clearTemporaryPreview = useCallback(() => {
    if (previewObjectUrl.current) {
      URL.revokeObjectURL(previewObjectUrl.current);
      previewObjectUrl.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTemporaryPreview();
    };
  }, [clearTemporaryPreview]);

  // Load the opportunity and confirm that the user has an active session.
  useEffect(() => {
    let cancelled = false;

    async function loadOpportunity() {
      setLoading(true);
      setErrorMessage("");

      try {
        if (!id) {
          throw new Error("The opportunity ID is missing from the URL.");
        }

        const sessionResponse = await fetch("/api/admin/session", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        const sessionResult = await sessionResponse.json();

        if (!sessionResponse.ok || !sessionResult.authenticated) {
          router.replace("/admin/login");
          return;
        }

        const response = await fetch(
          `/api/admin/opportunities/${encodeURIComponent(id)}`,
          {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Unable to retrieve this opportunity."
          );
        }

        const data = result.opportunity;

        if (!data) {
          throw new Error("Opportunity not found.");
        }
        if (cancelled) {
          return;
        }

        const loadedForm: OpportunityFormData = {
          title: data.title ?? "",
          organization: data.organization ?? "",
          category: normalizeStringArray(data.category),
          country: data.country ?? "",
          field: normalizeStringArray(data.field),
          study_level: cleanStudyLevels(data.study_level),
          funding: data.funding ?? "",
          deadline: formatDeadline(data.deadline),
          description: data.description ?? "",
          application_link: data.application_link ?? "",
          image_url: data.image_url ?? "",
          featured: Boolean(data.featured),
        };

        setFormData(loadedForm);
        setImagePreview(loadedForm.image_url);

        // Restore the existing publication settings.
        const savedStatus = data.publication_status;

        if (
          savedStatus === "published" ||
          savedStatus === "scheduled" ||
          savedStatus === "draft"
        ) {
          setPublicationAction(savedStatus);
        } else {
          setPublicationAction("published");
        }

        // Restore the scheduled publication date in Nigeria time.
        setPublishAtLocal(
          formatNigeriaDateTime(data.publish_at ?? null)
        );
      } catch (error: unknown) {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to load this opportunity.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadOpportunity();

    return () => {
      cancelled = true;
    };
  }, [id, router]);

  function handleChange(
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    const target = event.target;
    const { name, value } = target;

    if (
      target instanceof HTMLInputElement &&
      target.type === "checkbox"
    ) {
      const checked = target.checked;

      setFormData((current) => ({
        ...current,
        [name]: checked,
      }));

      return;
    }

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function handleCategoryChange(category: string) {
    setFormData((current) => {
      const alreadySelected = current.category.includes(category);

      return {
        ...current,
        category: alreadySelected
          ? current.category.filter((item) => item !== category)
          : [...current.category, category],
      };
    });
  }

  function handleFieldChange(field: string) {
    setFormData((current) => {
      const alreadySelected = current.field.includes(field);

      if (field === "All Fields") {
        return {
          ...current,
          field: alreadySelected ? [] : ["All Fields"],
        };
      }

      const otherFields = current.field.filter(
        (item) => item !== "All Fields",
      );

      return {
        ...current,
        field: alreadySelected
          ? otherFields.filter((item) => item !== field)
          : [...otherFields, field],
      };
    });
  }

  function handleStudyLevelChange(level: string) {
    setFormData((current) => {
      const alreadySelected = current.study_level.includes(level);

      if (level === "All Levels") {
        return {
          ...current,
          study_level: alreadySelected ? [] : ["All Levels"],
        };
      }

      const otherLevels = current.study_level.filter(
        (item) => item !== "All Levels",
      );

      return {
        ...current,
        study_level: alreadySelected
          ? otherLevels.filter((item) => item !== level)
          : [...otherLevels, level],
      };
    });
  }

  async function handleImageChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setErrorMessage("");
    setSelectedImage(null);

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setErrorMessage(
        "Please select a JPG, PNG, or WebP image. Animated GIFs are not supported.",
      );
      event.target.value = "";
      return;
    }

    if (file.size > MAX_ORIGINAL_IMAGE_SIZE) {
      setErrorMessage(
        "Please choose an original image smaller than 10 MB.",
      );
      event.target.value = "";
      return;
    }

    clearTemporaryPreview();

    const newPreviewUrl = URL.createObjectURL(file);
    previewObjectUrl.current = newPreviewUrl;
    setImagePreview(newPreviewUrl);

    try {
      const compressed = await compressImage(file);
      setSelectedImage(compressed);
    } catch (error: unknown) {
      clearTemporaryPreview();
      setImagePreview(formData.image_url);
      setSelectedImage(null);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to process the selected image.",
      );

      event.target.value = "";
    }
  }

  async function uploadImage(): Promise<string | null> {
    // If no new image was selected, retain the existing image URL.
    if (!selectedImage) {
      return formData.image_url.trim() || null;
    }

    if (selectedImage.size > MAX_IMAGE_SIZE) {
      throw new Error(
        "The compressed image exceeds 100 KB. Please select another image.",
      );
    }

    const safeTitle =
      formData.title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-") || "opportunity";

    const filePath =
      `opportunities/${safeTitle}-${Date.now()}.webp`;

    const { error: uploadError } = await supabase.storage
      .from("opportunity-images")
      .upload(filePath, selectedImage, {
        cacheControl: "31536000",
        contentType: "image/webp",
        upsert: false,
      });

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage
      .from("opportunity-images")
      .getPublicUrl(filePath);

    if (!data?.publicUrl) {
      throw new Error(
        "Unable to create a public URL for the uploaded image.",
      );
    }

    return data.publicUrl;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (saving) {
      return;
    }

    if (!id) {
      setErrorMessage("The opportunity ID is missing.");
      return;
    }

    if (!formData.title.trim()) {
      setErrorMessage("Please enter an opportunity title.");
      return;
    }

    if (!formData.organization.trim()) {
      setErrorMessage("Please enter the organization.");
      return;
    }

    if (formData.category.length === 0) {
      setErrorMessage("Please select at least one category.");
      return;
    }

    if (formData.field.length === 0) {
      setErrorMessage("Please select at least one field of study.");
      return;
    }

    if (formData.study_level.length === 0) {
      setErrorMessage("Please select at least one study level.");
      return;
    }

    if (!formData.description.trim()) {
      setErrorMessage("Please enter the opportunity description.");
      return;
    }

    if (
      formData.application_link.trim() &&
      !/^https?:\/\/[^\s]+$/i.test(formData.application_link.trim())
    ) {
      setErrorMessage(
        "Enter a valid application URL beginning with https:// or http://.",
      );
      return;
    }

    // Validate publication settings before updating the database.
    let publishAt: string | null = null;

    if (publicationAction === "scheduled") {
      if (!publishAtLocal) {
        setErrorMessage(
          "Please select the date and time when this opportunity should be published.",
        );
        return;
      }

      publishAt = convertNigeriaTimeToUTC(publishAtLocal);

      if (!publishAt) {
        setErrorMessage(
          "Please enter a valid publication date and time.",
        );
        return;
      }

      if (new Date(publishAt).getTime() <= Date.now()) {
        setErrorMessage(
          "The scheduled publication time must be in the future. Please select a later date and time.",
        );
        return;
      }
    }

    setSaving(true);

    try {
      const sessionResponse = await fetch("/api/admin/session", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });

      const sessionResult = await sessionResponse.json();

      if (!sessionResponse.ok || !sessionResult.authenticated) {
        router.replace("/admin/login");
        return;
      }

      const finalImageUrl = await uploadImage();

      const updateData = {
        title: formData.title.trim(),
        organization: formData.organization.trim(),
        category: formData.category,
        country: formData.country.trim(),
        field: formData.field,
        study_level: formData.study_level,
        funding: formData.funding.trim() || null,
        deadline: formData.deadline || null,
        description: formData.description.trim(),
        application_link: formData.application_link.trim(),
        image_url: finalImageUrl,
        featured: formData.featured,

        // Publication settings
        publication_status: publicationAction,
        publish_at:
          publicationAction === "scheduled" ? publishAt : null,
      };


      const response = await fetch(
        `/api/admin/opportunities/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "same-origin",
          body: JSON.stringify(updateData),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to update this opportunity."
        );
      }

      if (!result.opportunity) {
        throw new Error("The opportunity update could not be confirmed.");
      }

      router.push("/admin");
      router.refresh();
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while updating the opportunity.",
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  const labelClass = "block text-sm font-semibold text-gray-800";

  const sectionClass =
    "rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7";

  const checkboxGridClass =
    "mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2";

  const checkboxLabelClass =
    "flex cursor-pointer items-start gap-2 rounded-lg border border-gray-200 p-3 text-sm text-gray-700 transition hover:border-blue-300 hover:bg-blue-50";

  if (loading) {
    return (
      <main className="min-h-[60vh] bg-gray-50 px-4 py-16">
        <div className="mx-auto max-w-3xl rounded-xl border border-gray-200 bg-white p-8 text-center">
          <p className="text-gray-600">Loading opportunity...</p>
        </div>
      </main>
    );
  }

  if (errorMessage && !formData.title) {
    return (
      <main className="min-h-[60vh] bg-gray-50 px-4 py-10">
        <div className="mx-auto max-w-3xl">
          <button
            type="button"
            onClick={() => router.push("/admin")}
            className="mb-6 text-sm font-semibold text-blue-700 hover:underline"
          >
            ← Back to Dashboard
          </button>

          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800"
          >
            <h1 className="font-bold">Unable to load opportunity</h1>
            <p className="mt-2 text-sm">{errorMessage}</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-16">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-5 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-blue-700">
              ADMINISTRATION
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Edit Opportunity
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Update the details, application information, and publication settings for this opportunity.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/admin")}
            disabled={saving}
            className="w-fit rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            ← Back to Dashboard
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <section className={sectionClass}>
            <div className="mb-6 border-b border-gray-100 pb-4">
              <h2 className="text-lg font-bold text-gray-900">
                Basic information
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Update the title, organization, category, and eligibility details.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label htmlFor="title" className={labelClass}>
                  Opportunity title *
                </label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Chevening Scholarship 2027–2028"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="organization" className={labelClass}>
                  Organization *
                </label>
                <input
                  id="organization"
                  name="organization"
                  type="text"
                  value={formData.organization}
                  onChange={handleChange}
                  placeholder="e.g. UK Government"
                  required
                  className={inputClass}
                />
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div>
                  <p className={labelClass}>Category *</p>
                  <div className={checkboxGridClass}>
                    {categories.map((category) => (
                      <label key={category} className={checkboxLabelClass}>
                        <input
                          type="checkbox"
                          checked={formData.category.includes(category)}
                          onChange={() => handleCategoryChange(category)}
                          className="mt-0.5 accent-blue-700"
                        />
                        <span>{category}</span>
                      </label>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-gray-500">
                    Select all categories that apply.
                  </p>
                </div>

                <div>
                  <label htmlFor="country" className={labelClass}>
                    Country / Location
                  </label>
                  <input
                    id="country"
                    name="country"
                    type="text"
                    value={formData.country}
                    onChange={handleChange}
                    placeholder="e.g. United Kingdom, Nigeria, International"
                    className={inputClass}
                  />
                  <p className="mt-2 text-xs text-gray-500">
                    Enter the country or location where the opportunity is available.
                  </p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div>
                  <p className={labelClass}>Fields of study *</p>
                  <div className={checkboxGridClass}>
                    {fieldOptions.map((field) => (
                      <label key={field} className={checkboxLabelClass}>
                        <input
                          type="checkbox"
                          checked={formData.field.includes(field)}
                          onChange={() => handleFieldChange(field)}
                          className="mt-0.5 accent-blue-700"
                        />
                        <span>{field}</span>
                      </label>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-gray-500">
                    Choose “All Fields” for opportunities open to applicants from any academic field.
                  </p>
                </div>

                <div>
                  <p className={labelClass}>Study level *</p>
                  <div className={checkboxGridClass}>
                    {studyLevelOptions.map((level) => (
                      <label key={level} className={checkboxLabelClass}>
                        <input
                          type="checkbox"
                          checked={formData.study_level.includes(level)}
                          onChange={() => handleStudyLevelChange(level)}
                          className="mt-0.5 accent-blue-700"
                        />
                        <span>{level}</span>
                      </label>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-gray-500">
                    Select every study level that applies.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="funding" className={labelClass}>
                    Funding
                  </label>
                  <select
                    id="funding"
                    name="funding"
                    value={formData.funding}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">Select funding type</option>
                    {fundingOptions.map((funding) => (
                      <option key={funding} value={funding}>
                        {funding}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="deadline" className={labelClass}>
                    Application deadline
                  </label>
                  <input
                    id="deadline"
                    name="deadline"
                    type="date"
                    value={formData.deadline}
                    onChange={handleChange}
                    className={inputClass}
                  />
                  <p className="mt-2 text-xs text-gray-500">
                    Expired opportunities can remain accessible through their direct links.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className={sectionClass}>
            <div className="mb-6 border-b border-gray-100 pb-4">
              <h2 className="text-lg font-bold text-gray-900">
                Description
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Provide the information applicants need to make an informed decision.
              </p>
            </div>

            <div>
              <label htmlFor="description" className={labelClass}>
                Opportunity description *
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the opportunity, eligibility requirements, benefits, application process, and important dates..."
                rows={10}
                required
                className={`${inputClass} min-h-56 resize-y`}
              />
              <p className="mt-2 text-xs text-gray-500">
                Include eligibility, benefits, requirements, application instructions, and important dates.
              </p>
            </div>
          </section>

          <section className={sectionClass}>
            <div className="mb-6 border-b border-gray-100 pb-4">
              <h2 className="text-lg font-bold text-gray-900">
                Application & image
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Update the official application link or replace the current image.
              </p>
            </div>

            <div className="space-y-6">
              <div>
                <label htmlFor="application_link" className={labelClass}>
                  Application URL
                </label>
                <input
                  id="application_link"
                  name="application_link"
                  type="url"
                  value={formData.application_link}
                  onChange={handleChange}
                  placeholder="https://example.com/apply"
                  className={inputClass}
                />
                <p className="mt-2 text-xs text-gray-500">
                  Use the official application page whenever possible.
                </p>
              </div>

              <div>
                <label htmlFor="image_upload" className={labelClass}>
                  Replace opportunity image
                </label>
                <input
                  id="image_upload"
                  name="image_upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  disabled={saving}
                  className="mt-2 block w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-700 file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
                />
                <p className="mt-2 text-xs text-gray-500">
                  JPG, PNG, or WebP; maximum original size 10 MB. A new image is compressed to 100 KB or less before upload. Leave this field untouched to keep the current image.
                </p>

                {imagePreview && (
                  <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Image preview
                    </p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imagePreview}
                      alt="Opportunity preview"
                      className="h-40 w-full max-w-xs rounded-lg border border-gray-200 bg-white object-cover"
                    />

                    {selectedImage && (
                      <p className="mt-2 text-sm text-green-700">
                        Optimized image ready:{" "}
                        {(selectedImage.size / 1024).toFixed(1)} KB
                      </p>
                    )}
                  </div>
                )}
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-blue-100 bg-blue-50 p-4">
                <input
                  type="checkbox"
                  name="featured"
                  checked={formData.featured}
                  onChange={handleChange}
                  className="mt-1 accent-blue-700"
                />
                <span>
                  <span className="block text-sm font-semibold text-gray-900">
                    Mark this opportunity as featured
                  </span>
                  <span className="mt-1 block text-xs text-gray-600">
                    Enable this if the opportunity should receive featured placement on your website.
                  </span>
                </span>
              </label>
            </div>
          </section>

          {/* Publication settings */}
          <section className={sectionClass}>
            <div className="mb-6 border-b border-gray-100 pb-4">
              <h2 className="text-lg font-bold text-gray-900">
                Publication settings
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Choose when this opportunity should become visible on Opportunity Sphere.
              </p>
            </div>

            <div className="space-y-3">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${
                  publicationAction === "published"
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-200 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name="publicationAction"
                  value="published"
                  checked={publicationAction === "published"}
                  onChange={() => {
                    setPublicationAction("published");
                    setErrorMessage("");
                  }}
                  className="mt-1 size-4 accent-blue-700"
                />

                <span>
                  <span className="block text-sm font-semibold text-gray-900">
                    Publish Now
                  </span>
                  <span className="mt-1 block text-xs text-gray-600">
                    Make this opportunity immediately available to visitors.
                  </span>
                </span>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${
                  publicationAction === "scheduled"
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-200 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name="publicationAction"
                  value="scheduled"
                  checked={publicationAction === "scheduled"}
                  onChange={() => {
                    setPublicationAction("scheduled");
                    setErrorMessage("");
                  }}
                  className="mt-1 size-4 accent-blue-700"
                />

                <span>
                  <span className="block text-sm font-semibold text-gray-900">
                    Schedule Publication
                  </span>
                  <span className="mt-1 block text-xs text-gray-600">
                    Choose a future date and time. Supabase will publish it automatically, even when you are not logged in.
                  </span>
                </span>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${
                  publicationAction === "draft"
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-200 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name="publicationAction"
                  value="draft"
                  checked={publicationAction === "draft"}
                  onChange={() => {
                    setPublicationAction("draft");
                    setErrorMessage("");
                  }}
                  className="mt-1 size-4 accent-blue-700"
                />

                <span>
                  <span className="block text-sm font-semibold text-gray-900">
                    Save as Draft
                  </span>
                  <span className="mt-1 block text-xs text-gray-600">
                    Keep this opportunity private. It will not appear on the public website.
                  </span>
                </span>
              </label>
            </div>

            {publicationAction === "scheduled" && (
              <div className="mt-5 rounded-lg border border-blue-200 bg-blue-50 p-4">
                <label
                  htmlFor="publish_at"
                  className="block text-sm font-semibold text-gray-900"
                >
                  Publication date and time (Nigeria time) *
                </label>

                <input
                  id="publish_at"
                  type="datetime-local"
                  value={publishAtLocal}
                  onChange={(event) => {
                    setPublishAtLocal(event.target.value);
                    setErrorMessage("");
                  }}
                  required={publicationAction === "scheduled"}
                  className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-2 text-xs leading-5 text-gray-600">
                  The selected time is interpreted as West Africa Time (WAT, UTC+1). The opportunity remains hidden until the scheduled time. Supabase checks for due publications every minute.
                </p>
              </div>
            )}

            {publicationAction === "published" && (
              <p className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                This opportunity will be publicly visible after you save your changes.
              </p>
            )}

            {publicationAction === "draft" && (
              <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                This opportunity will be hidden from public visitors after you save your changes.
              </p>
            )}
          </section>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              <p className="font-bold">Unable to update opportunity</p>
              <p className="mt-1 break-words">{errorMessage}</p>
            </div>
          )}

          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => router.push("/admin")}
              disabled={saving}
              className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? "Uploading & saving..."
                : publicationAction === "published"
                  ? "Save & Publish"
                  : publicationAction === "scheduled"
                    ? "Save & Schedule"
                    : "Save as Draft"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
