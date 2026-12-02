"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { toast } from "sonner";

interface VideoUploaderProps {
  value?: string;
  onChange: (url: string, videoData?: File) => void;
  className?: string;
  deleteAfterUpload?: boolean;
}

export function VideoUploader({
  value,
  onChange,
  className,
  deleteAfterUpload = false,
}: VideoUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localVideoUrl, setLocalVideoUrl] = useState<string | null>(null);
  const [isUploadComplete, setIsUploadComplete] = useState(!!value);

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

        // 1. Get temp upload URL from server
        const { uploadUrl, filePath } = await fetch(
          "/api/admin/dropbox-upload-url",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fileName: file.name, fileType: "video" }),
          },
        ).then((r) => r.json());

        // 2. Upload directly from browser to Dropbox
        await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": "application/octet-stream" },
          body: file,
        });

        // 3. Get shared URL
        const { url } = await fetch("/api/admin/dropbox-share-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filePath }),
        }).then((r) => r.json());

        setLocalVideoUrl(url);
        onChange(url, file);
        setIsUploadComplete(true);
        if (deleteAfterUpload) {
          setLocalVideoUrl(null);
          setIsUploadComplete(false);
        }
      } catch (err) {
        setLocalVideoUrl(null);
        setError(err instanceof Error ? err.message : "Failed to upload video");
      } finally {
        setIsUploading(false);
      }
    },
    [onChange],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "video/*": [".mp4", ".mov", ".avi", ".mkv"],
    },
    maxFiles: 1,
    multiple: false,
  });

  const removeVideo = async () => {
    if (!displayUrl) return;

    const response = await fetch("/api/admin/delete-video", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ url: displayUrl }),
    });

    if (response.ok) {
      setLocalVideoUrl(null);
      setIsUploadComplete(false);
      onChange("", undefined);
      toast.success("Video deleted successfully");
    }
  };

  const displayUrl = localVideoUrl || value;

  return (
    <div className={cn("space-y-4 w-full", className)}>
      {displayUrl && isUploadComplete ? (
        <div className="relative w-full max-w-[400px] aspect-video overflow-hidden rounded-lg border border-black/20">
          <video
            src={value || displayUrl || undefined}
            onError={() => {
              setLocalVideoUrl(null);
              setIsUploadComplete(false);
              onChange("", undefined);
            }}
            controls
            className="object-cover w-full h-full"
          />
          <Button
            type="button"
            variant="destructive"
            size="icon"
            className="absolute right-2 top-2 bg-red-500"
            onClick={removeVideo}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={cn(
            "relative rounded-xl border border-dashed border-black/20 bg-[#FAFAF9] p-8 transition-colors hover:border-primary/50 hover:bg-primary/[0.03]",
            "flex flex-col items-center justify-center gap-2 cursor-pointer",
            isDragActive && "border-blue-500 bg-blue-50",
            isUploading && "pointer-events-none opacity-60",
          )}
        >
          <input {...getInputProps()} />
          {isUploading ? (
            <>
              <Loader2 className="h-10 w-10 animate-spin text-gray-400" />
              <p className="text-sm text-gray-600">Uploading...</p>
            </>
          ) : (
            <>
              <Upload className="h-10 w-10 text-gray-400" />
              <p className="text-sm text-gray-600">
                {isDragActive
                  ? "Drop the video here"
                  : "Drag & drop a video here, or click to select"}
              </p>
            </>
          )}
        </div>
      )}
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
