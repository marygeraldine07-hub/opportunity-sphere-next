
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase"; // Temporary: image storage only; authentication uses secure session cookies.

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

const fieldsOfStudy = [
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

const studyLevels = [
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

const MAX_ORIGINAL_IMAGE_SIZE = 10 * 1024 * 1024;
const TARGET_IMAGE_SIZE = 100 * 1024;

type PublicationAction = "published" | "scheduled" | "draft";

type FormData = {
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
  featured: boolean;
};

const initialFormData: FormData = {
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
  featured: false,
};

function getErrorMessage(error: unknown): string {
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "An unexpected error occurred. Please try again.";
}

function createSlug(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

// Converts a datetime-local value into a UTC ISO timestamp.
// The selected time is explicitly interpreted as Nigeria time (UTC+1).
function convertNigeriaTimeToUTC(value: string): string | null {
  if (!value) return null;

  const date = new Date(`${value}:00+01:00`);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toISOString();
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Unable to read the selected image."));
    };

    image.src = objectUrl;
  });
}

function canvasToWebP(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Unable to compress this image."));
        }
      },
      "image/webp",
      quality
    );
  });
}

async function compressImage(file: File): Promise<File> {
  const image = await loadImage(file);

  let scale = Math.min(
    1,
    1200 / image.width,
    1200 / image.height
  );

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const canvas = document.createElement("canvas");

    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error(
        "Your browser could not process this image."
      );
    }

    context.drawImage(
      image,
      0,
      0,
      canvas.width,
      canvas.height
    );

    for (const quality of [0.82, 0.68, 0.54, 0.4, 0.28]) {
      const blob = await canvasToWebP(canvas, quality);

      if (blob.size <= TARGET_IMAGE_SIZE) {
        return new File(
          [blob],
          `opportunity-${Date.now()}.webp`,
          { type: "image/webp" }
        );
      }
    }

    scale *= 0.8;
  }

  throw new Error(
    "This image could not be reduced to 100 KB. Please choose a simpler or smaller image."
  );
}

export default function AdminAddOpportunity() {
  const router = useRouter();

  const [formData, setFormData] =
    useState<FormData>(initialFormData);

  const [publicationAction, setPublicationAction] =
    useState<PublicationAction>("published");

  const [publishAtLocal, setPublishAtLocal] = useState("");

  const [selectedImage, setSelectedImage] =
    useState<File | null>(null);

  const [imagePreview, setImagePreview] = useState("");

  const [processingImage, setProcessingImage] =
    useState(false);

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [checkingAuth, setCheckingAuth] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);
  const imageRequestRef = useRef(0);
  const mountedRef = useRef(true);

  const releasePreview = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setImagePreview("");
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      imageRequestRef.current += 1;

      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  // Verify that an administrator is signed in.
  useEffect(() => {
    let active = true;

    async function checkAuthentication() {
      try {
        const response = await fetch("/api/admin/session", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to verify your administrator session.");
        }

        const session = await response.json();

        if (!active) return;

        if (!session.authenticated) {
          router.replace("/admin/login");
          return;
        }

        setCheckingAuth(false);
      } catch (error: unknown) {
        console.error(
          "Admin authentication check failed:",
          error
        );

        if (active) {
          setErrorMessage(
            "Unable to verify your login. Please sign in again."
          );
          setCheckingAuth(false);
        }
      }
    }

    void checkAuthentication();

    return () => {
      active = false;
    };
  }, [router]);

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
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
  };

  const handleCategoryChange = (category: string) => {
    setFormData((current) => ({
      ...current,
      category: current.category.includes(category)
        ? current.category.filter((item) => item !== category)
        : [...current.category, category],
    }));
  };

  const handleFieldChange = (field: string) => {
    setFormData((current) => {
      const alreadySelected = current.field.includes(field);

      if (field === "All Fields") {
        return {
          ...current,
          field: alreadySelected ? [] : ["All Fields"],
        };
      }

      const otherFields = current.field.filter(
        (item) => item !== "All Fields"
      );

      return {
        ...current,
        field: alreadySelected
          ? otherFields.filter((item) => item !== field)
          : [...otherFields, field],
      };
    });
  };

  const handleStudyLevelChange = (level: string) => {
    setFormData((current) => {
      const alreadySelected =
        current.study_level.includes(level);

      if (level === "All Levels") {
        return {
          ...current,
          study_level: alreadySelected ? [] : ["All Levels"],
        };
      }

      const otherLevels = current.study_level.filter(
        (item) => item !== "All Levels"
      );

      return {
        ...current,
        study_level: alreadySelected
          ? otherLevels.filter((item) => item !== level)
          : [...otherLevels, level],
      };
    });
  };

  const handleImageChange = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    setErrorMessage("");
    setSuccessMessage("");

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (
      file.type === "image/gif" ||
      file.type === "image/svg+xml"
    ) {
      setErrorMessage(
        "Please choose a JPEG, PNG, or WebP image. Animated GIF and SVG files are not supported."
      );
      event.target.value = "";
      return;
    }

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(
        file.type
      )
    ) {
      setErrorMessage(
        "Please choose a JPEG, PNG, or WebP image."
      );
      event.target.value = "";
      return;
    }

    if (file.size > MAX_ORIGINAL_IMAGE_SIZE) {
      setErrorMessage(
        "Please choose an original image no larger than 10 MB."
      );
      event.target.value = "";
      return;
    }

    const requestId = ++imageRequestRef.current;

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const previewUrl = URL.createObjectURL(file);
    previewUrlRef.current = previewUrl;

    setImagePreview(previewUrl);
    setSelectedImage(null);
    setProcessingImage(true);

    try {
      const compressedFile = await compressImage(file);

      if (
        !mountedRef.current ||
        requestId !== imageRequestRef.current
      ) {
        return;
      }

      setSelectedImage(compressedFile);

      setSuccessMessage(
        `Image ready: ${(compressedFile.size / 1024).toFixed(1)} KB.`
      );
    } catch (error: unknown) {
      console.error("Image processing error:", error);

      if (
        !mountedRef.current ||
        requestId !== imageRequestRef.current
      ) {
        return;
      }

      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }

      setSelectedImage(null);
      setImagePreview("");
      setErrorMessage(getErrorMessage(error));

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } finally {
      if (
        mountedRef.current &&
        requestId === imageRequestRef.current
      ) {
        setProcessingImage(false);
      }
    }
  };

  const uploadImage = async (
    image: File
  ): Promise<{ url: string; path: string }> => {
    if (image.size > TARGET_IMAGE_SIZE) {
      throw new Error(
        "The image is larger than 100 KB. Please select another image."
      );
    }

    const safeTitle =
      createSlug(formData.title) || "opportunity";

    const fileName = `${safeTitle}-${Date.now()}.webp`;
    const filePath = `opportunities/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("opportunity-images")
      .upload(filePath, image, {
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

    if (!data.publicUrl) {
      const { error: cleanupError } = await supabase.storage
        .from("opportunity-images")
        .remove([filePath]);

      if (cleanupError) {
        console.error(
          "Unable to clean up uploaded image:",
          cleanupError
        );
      }

      throw new Error(
        "Unable to retrieve the uploaded image URL."
      );
    }

    return {
      url: data.publicUrl,
      path: filePath,
    };
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    if (saving || processingImage) return;

    if (checkingAuth) {
      setErrorMessage(
        "Please wait while administrator access is verified."
      );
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

    if (formData.study_level.length === 0) {
      setErrorMessage("Please select at least one study level.");
      return;
    }

    if (!formData.description.trim()) {
      setErrorMessage(
        "Please enter the opportunity description."
      );
      return;
    }

    if (
      formData.application_link.trim() &&
      !/^https?:\/\/[^\s]+$/i.test(
        formData.application_link.trim()
      )
    ) {
      setErrorMessage(
        "Enter a valid application URL beginning with https:// or http://."
      );
      return;
    }

    const slug = createSlug(formData.title);

    if (!slug) {
      setErrorMessage(
        "Unable to create a valid opportunity slug. Please revise the title."
      );
      return;
    }

    if (formData.deadline) {
      const deadlineDate = new Date(
        `${formData.deadline}T00:00:00`
      );

      if (Number.isNaN(deadlineDate.getTime())) {
        setErrorMessage("Please enter a valid deadline.");
        return;
      }
    }

    // A scheduled opportunity must have a valid future publication time.
    let publishAt: string | null = null;

    if (publicationAction === "scheduled") {
      if (!publishAtLocal) {
        setErrorMessage(
          "Please select the date and time when this opportunity should be published."
        );
        return;
      }

      publishAt = convertNigeriaTimeToUTC(publishAtLocal);

      if (!publishAt) {
        setErrorMessage(
          "Please enter a valid publication date and time."
        );
        return;
      }

      if (new Date(publishAt).getTime() <= Date.now()) {
        setErrorMessage(
          "The scheduled publication time must be in the future. Please select a later date and time."
        );
        return;
      }
    }

    setSaving(true);

    let uploadedImagePath: string | null = null;

    try {
      let imageUrl: string | null = null;

      if (selectedImage) {
        const uploaded = await uploadImage(selectedImage);
        imageUrl = uploaded.url;
        uploadedImagePath = uploaded.path;
      }

      const opportunityData = {
        title: formData.title.trim(),
        slug,
        organization: formData.organization.trim(),
        category: formData.category,
        country: formData.country.trim(),
        field: formData.field,
        study_level: formData.study_level,
        funding: formData.funding || null,
        deadline: formData.deadline || null,
        description: formData.description.trim(),
        application_link: formData.application_link.trim(),
        image_url: imageUrl,
        featured: formData.featured,

        // Publication controls
        publication_status: publicationAction,
        publish_at: publicationAction === "scheduled"
          ? publishAt
          : null,
      };


      const response = await fetch("/api/admin/opportunities", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(opportunityData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to save the opportunity."
        );
      }


      // The database record was saved successfully.
      // Do not remove the uploaded image after this point.
      uploadedImagePath = null;

      if (publicationAction === "published") {
        router.push("/admin");
      } else if (publicationAction === "scheduled") {
        router.push("/admin");
      } else {
        router.push("/admin");
      }

      router.refresh();
    } catch (error: unknown) {
      console.error("Error adding opportunity:", error);

      // If insertion failed after upload, try to remove the
      // orphaned image from Supabase Storage.
      if (uploadedImagePath) {
        const { error: cleanupError } = await supabase.storage
          .from("opportunity-images")
          .remove([uploadedImagePath]);

        if (cleanupError) {
          console.error(
            "Unable to remove orphaned image:",
            cleanupError
          );
        }
      }

      setErrorMessage(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const submitButtonText = () => {
    if (processingImage) return "Processing image...";
    if (saving) return "Uploading and saving...";

    if (publicationAction === "published") {
      return "Publish Opportunity";
    }

    if (publicationAction === "scheduled") {
      return "Schedule Publication";
    }

    return "Save as Draft";
  };

  if (checkingAuth) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4">
        <p className="text-sm text-slate-600">
          Checking administrator access...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col justify-between gap-4 px-4 py-6 sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-blue-700">
              ADMINISTRATION
            </p>

            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Add Opportunity
            </h1>

            <p className="mt-2 text-sm text-slate-600">
              Add an opportunity and choose when it should become visible on Opportunity Sphere.
            </p>
          </div>

          <Link
            href="/admin"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold hover:bg-slate-50"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic information */}
          <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div>
              <h2 className="text-lg font-bold">
                Basic information
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Enter the main details about the opportunity.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="title"
                  className="mb-2 block text-sm font-semibold"
                >
                  Opportunity title *
                </label>

                <input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. DAAD Scholarship"
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="organization"
                  className="mb-2 block text-sm font-semibold"
                >
                  Organization *
                </label>

                <input
                  id="organization"
                  name="organization"
                  value={formData.organization}
                  onChange={handleChange}
                  placeholder="e.g. DAAD"
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="sm:col-span-2">
                <fieldset>
                  <legend className="mb-3 text-sm font-semibold">
                    Categories *
                  </legend>

                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {categories.map((category) => (
                      <label
                        key={category}
                        className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={formData.category.includes(
                            category
                          )}
                          onChange={() =>
                            handleCategoryChange(category)
                          }
                          className="size-4 accent-blue-700"
                        />
                        {category}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>

              <div>
                <label
                  htmlFor="country"
                  className="mb-2 block text-sm font-semibold"
                >
                  Country / Location
                </label>

                <input
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  placeholder="e.g. United Kingdom or Worldwide"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="funding"
                  className="mb-2 block text-sm font-semibold"
                >
                  Funding type
                </label>

                <select
                  id="funding"
                  name="funding"
                  value={formData.funding}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">
                    Select funding type
                  </option>

                  {fundingOptions.map((funding) => (
                    <option key={funding} value={funding}>
                      {funding}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="deadline"
                  className="mb-2 block text-sm font-semibold"
                >
                  Application deadline
                </label>

                <input
                  id="deadline"
                  name="deadline"
                  type="date"
                  value={formData.deadline}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-2 text-xs text-slate-500">
                  Leave blank if no deadline is specified.
                </p>
              </div>
            </div>
          </section>

          {/* Fields of study */}
          <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div>
              <h2 className="text-lg font-bold">
                Fields of study
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Select the academic or professional fields that apply.
              </p>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {fieldsOfStudy.map((field) => (
                <label
                  key={field}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={formData.field.includes(field)}
                    onChange={() => handleFieldChange(field)}
                    className="size-4 accent-blue-700"
                  />
                  {field}
                </label>
              ))}
            </div>

            <p className="text-xs text-slate-500">
              Selecting All Fields clears other field selections.
            </p>
          </section>

          {/* Study levels */}
          <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div>
              <h2 className="text-lg font-bold">
                Eligible study levels *
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Select all applicable study levels.
              </p>
            </div>

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {studyLevels.map((level) => (
                <label
                  key={level}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={formData.study_level.includes(level)}
                    onChange={() =>
                      handleStudyLevelChange(level)
                    }
                    className="size-4 accent-blue-700"
                  />
                  {level}
                </label>
              ))}
            </div>
          </section>

          {/* Description */}
          <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div>
              <h2 className="text-lg font-bold">
                Opportunity description
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Give applicants useful, accurate information about this opportunity.
              </p>
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-semibold"
              >
                Description *
              </label>

              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={12}
                required
                placeholder="Explain the opportunity, eligibility, benefits, requirements, application process, and important dates..."
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm leading-6 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-2 text-xs text-slate-500">
                Include specific details that help readers decide whether they qualify and how to apply.
              </p>
            </div>
          </section>

          {/* Application link and image */}
          <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div>
              <h2 className="text-lg font-bold">
                Application and image
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Provide the official application link and an optional image.
              </p>
            </div>

            <div>
              <label
                htmlFor="application_link"
                className="mb-2 block text-sm font-semibold"
              >
                Official application URL
              </label>

              <input
                id="application_link"
                name="application_link"
                type="url"
                value={formData.application_link}
                onChange={handleChange}
                placeholder="https://example.com/apply"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="image_upload"
                className="mb-2 block text-sm font-semibold"
              >
                Opportunity image
              </label>

              <input
                ref={fileInputRef}
                id="image_upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                disabled={processingImage || saving}
                className="block w-full rounded-lg border border-slate-300 p-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-semibold file:text-blue-700"
              />

              <p className="mt-2 text-xs text-slate-500">
                Maximum original file size: 10 MB. The image is converted to WebP and compressed to 100 KB or less before upload.
              </p>
            </div>

            {processingImage && (
              <p
                role="status"
                className="text-sm text-blue-700"
              >
                Resizing and compressing image...
              </p>
            )}

            {imagePreview && (
              <div className="rounded-lg border border-slate-200 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="Preview of the selected opportunity image"
                  className="max-h-64 w-auto max-w-full rounded-lg object-contain"
                />

                {selectedImage && (
                  <p className="mt-3 text-sm text-slate-600">
                    Optimized size:{" "}
                    {(selectedImage.size / 1024).toFixed(1)} KB
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    imageRequestRef.current += 1;
                    setProcessingImage(false);
                    setSelectedImage(null);
                    releasePreview();

                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }

                    setSuccessMessage("");
                    setErrorMessage("");
                  }}
                  disabled={saving}
                  className="mt-3 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
                >
                  Remove selected image
                </button>
              </div>
            )}

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-4">
              <input
                type="checkbox"
                name="featured"
                checked={formData.featured}
                onChange={handleChange}
                className="mt-1 size-4 accent-blue-700"
              />

              <span>
                <span className="block text-sm font-semibold">
                  Feature this opportunity
                </span>
                <span className="mt-1 block text-xs text-slate-500">
                  Mark it as featured so the homepage can highlight it.
                </span>
              </span>
            </label>
          </section>

          {/* Publication settings */}
          <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div>
              <h2 className="text-lg font-bold">
                Publication settings
              </h2>

              <p className="mt-1 text-sm text-slate-600">
                Choose whether this opportunity should be published immediately, published automatically later, or saved privately as a draft.
              </p>
            </div>

            <div className="space-y-3">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${
                  publicationAction === "published"
                    ? "border-blue-600 bg-blue-50"
                    : "border-slate-200 hover:bg-slate-50"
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
                  <span className="block text-sm font-semibold">
                    Publish Now
                  </span>
                  <span className="mt-1 block text-xs text-slate-600">
                    Make this opportunity immediately available to visitors.
                  </span>
                </span>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${
                  publicationAction === "scheduled"
                    ? "border-blue-600 bg-blue-50"
                    : "border-slate-200 hover:bg-slate-50"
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
                  <span className="block text-sm font-semibold">
                    Schedule Publication
                  </span>
                  <span className="mt-1 block text-xs text-slate-600">
                    Choose a future date and time. Supabase will publish it automatically, even when you are not logged in.
                  </span>
                </span>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${
                  publicationAction === "draft"
                    ? "border-blue-600 bg-blue-50"
                    : "border-slate-200 hover:bg-slate-50"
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
                  <span className="block text-sm font-semibold">
                    Save as Draft
                  </span>
                  <span className="mt-1 block text-xs text-slate-600">
                    Save this opportunity privately. It will not appear on the public website.
                  </span>
                </span>
              </label>
            </div>

            {publicationAction === "scheduled" && (
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                <label
                  htmlFor="publish_at"
                  className="mb-2 block text-sm font-semibold text-slate-900"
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
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-2 text-xs leading-5 text-slate-600">
                  The time you select is interpreted as West Africa Time (WAT, UTC+1). The opportunity will remain hidden until its scheduled publication time.
                </p>
              </div>
            )}
          </section>

          {/* Messages */}
          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              <p className="font-bold">
                Unable to save opportunity
              </p>
              <p className="mt-1">{errorMessage}</p>
            </div>
          )}

          {successMessage && !errorMessage && (
            <div
              role="status"
              className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
            >
              {successMessage}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <Link
              href="/admin"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={
                saving ||
                processingImage ||
                checkingAuth
              }
              className="inline-flex items-center justify-center rounded-lg bg-blue-700 px-6 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitButtonText()}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
