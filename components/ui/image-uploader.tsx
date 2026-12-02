"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, Loader2, Moon, Sun } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface ImageUploaderProps {
  value?: string;
  onChange: (url: string, imageData?: File) => void;
  className?: string;
  deleteAfterUpload?: boolean;
  isLogo?: boolean;
  multiple?: boolean;
  recommendedDimension?: string;
  // logo/icon preview background: "light" (default, colour/dark logos) or "dark" (white icons/marks)
  previewBg?: "dark" | "light";
  // photo preview fit: "cover" (default, fills the frame) or "contain" (whole image, e.g. team portraits)
  fit?: "cover" | "contain";
}

export function ImageUploader({ value, onChange, className, deleteAfterUpload = false, isLogo = false, multiple = false, recommendedDimension, previewBg = "light", fit = "cover"}: ImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localImageUrl, setLocalImageUrl] = useState<string | null>(null);
  const [isUploadComplete, setIsUploadComplete] = useState(!!value);
  // logo/icon preview background: follows previewBg until the corner button flips it
  const [previewOverride, setPreviewOverride] = useState<boolean | null>(null);
  const lightPreview = previewOverride ?? previewBg === "light";

  // follow the controlled value (state adjusted during render, not in an effect)
  const [syncedValue, setSyncedValue] = useState(value);
  if (syncedValue !== value) {
    setSyncedValue(value);
    setIsUploadComplete(!!value);
  }

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      try {
        setIsUploading(true);
        setError(null);
        setIsUploadComplete(false);

        if (multiple) {
          const formData = new FormData();
          acceptedFiles.forEach((file) => {
            formData.append("files", file); // same key for all files
          });
          formData.append("fileType", "image");
          const response = await fetch("/api/admin/upload-multiple", {
            method: "POST",
            body: formData,
          });

          if (response.status !== 200) {
            alert("Upload failed");
            return;
          }

          const data = await response.json();
          // You get back an array of URLs
          if (Array.isArray(data.urls)) {
            data.urls.forEach((url: string, index: number) => {
              onChange(url, acceptedFiles[index]); // optional second arg
            });
          }

        } else {
          const formData = new FormData();
          formData.append("file", file);
          formData.append("fileType", "image");
          const response = await fetch("/api/admin/upload", {
            method: "POST",
            body: formData,
          });

          if (response.status !== 200) {
            setLocalImageUrl(null);
            alert("Upload failed");
            return;
          }

          const data = await response.json();
          setLocalImageUrl(data.url);
          onChange(data.url, file);
          setIsUploadComplete(true);
        }


        if (deleteAfterUpload) {
          setLocalImageUrl(null);
          setIsUploadComplete(false);
        }
      } catch (err) {
        setLocalImageUrl(null);
        setError(err instanceof Error ? err.message : "Failed to upload image");
      } finally {
        setIsUploading(false);
      }
    },
    [onChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".gif", ".svg"],
    },
    maxFiles: multiple ? undefined : 1,
    multiple: multiple,
  });

  const removeImage = async () => {
    if (!displayUrl) return;

    const response = await fetch("/api/admin/delete-image", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ url: displayUrl }),
    });

    if (response.ok) {
      setLocalImageUrl(null);
      setIsUploadComplete(false);
      onChange("", undefined);
      alert("Image deleted successfully")
    }else{
      setLocalImageUrl(null);
      setIsUploadComplete(false);
      onChange("", undefined);
    }
  };

  const displayUrl = localImageUrl || value;

  // logos and icons are shown whole (object-contain) on a checkerboard, so light and dark marks both read
  const contain = isLogo;
  const previewSrc = value ? value : displayUrl;

  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      {displayUrl && previewSrc && isUploadComplete ? (
        <div
          className={cn(
            "group/preview relative overflow-hidden rounded-xl border border-black/[0.1] shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
            contain
              ? cn(
                  "aspect-square w-full max-w-[160px] bg-[length:16px_16px] bg-[position:0_0,8px_8px] transition-colors",
                  lightPreview
                    ? "[background-color:#fff] [background-image:linear-gradient(45deg,#ececec_25%,transparent_25%,transparent_75%,#ececec_75%),linear-gradient(45deg,#ececec_25%,transparent_25%,transparent_75%,#ececec_75%)]"
                    : "border-black/40 [background-color:#1a1a1a] [background-image:linear-gradient(45deg,#262626_25%,transparent_25%,transparent_75%,#262626_75%),linear-gradient(45deg,#262626_25%,transparent_25%,transparent_75%,#262626_75%)]",
                )
              : "aspect-[4/3] w-full max-w-[320px] bg-[#F4F4F2]",
          )}
        >
          <Image
            src={previewSrc}
            alt="Uploaded image"
            fill
            sizes={contain ? "160px" : "320px"}
            className={contain ? "object-contain p-4" : fit === "contain" ? "object-contain" : "object-cover"}
          />
          {contain && (
            <button
              type="button"
              onClick={() => setPreviewOverride(!lightPreview)}
              aria-label={lightPreview ? "Preview on dark background" : "Preview on light background"}
              title={lightPreview ? "Dark background" : "Light background"}
              className="absolute bottom-2 left-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/95 text-secondary/70 shadow-md ring-1 ring-black/10 transition-colors hover:bg-secondary hover:text-white"
            >
              {lightPreview ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            </button>
          )}
          <button
            type="button"
            onClick={removeImage}
            aria-label="Remove image"
            title="Remove image"
            className="absolute right-2 top-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/95 text-red-600 shadow-md ring-1 ring-black/10 transition-colors hover:bg-red-600 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={cn(
            "relative flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-black/20 bg-[#FAFAF9] px-6 py-7 text-center transition-colors hover:border-primary/50 hover:bg-primary/[0.03]",
            contain && "max-w-[320px]",
            isDragActive && "border-primary bg-primary/[0.05]",
            isUploading && "pointer-events-none opacity-70",
          )}
        >
          <input {...getInputProps()} />
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-secondary/60 shadow-sm ring-1 ring-black/[0.08]">
            {isUploading ? (
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            ) : (
              <Upload className="h-5 w-5" />
            )}
          </span>
          <p className="text-[13px] font-medium text-secondary/80">
            {isUploading
              ? "Uploading…"
              : isDragActive
                ? "Drop the image here"
                : contain
                  ? "Upload logo / icon"
                  : "Drag & drop an image, or click to browse"}
          </p>
          {recommendedDimension && !isUploading && (
            <p className="text-[11.5px] text-secondary/50">{recommendedDimension}</p>
          )}
        </div>
      )}
      {error && <p className="text-[12.5px] text-red-600">{error}</p>}
    </div>
  );
}
