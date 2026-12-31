"use client";


import AdminLoadable from "@/app/components/admin/common/AdminLoadable";
import AdminVisitLink from "@/app/components/admin/common/AdminVisitLink";
import AdminPageActions from "@/app/components/admin/common/AdminPageActions";
import AdminSubmitButton from "@/app/components/admin/common/AdminSubmitButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import {
  AdminField,
  AdminFieldGrid,
  AdminSectionBody,
  AdminSubsection,
} from "@/app/components/admin/common/AdminLayout";
import { useUnsavedChanges } from "@/app/components/admin/common/useUnsavedChanges";
import AdminItemContainer from "@/app/components/admin/common/AdminItemContainer";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import TinyEditor from "../common/TinyMceEditor";
import { Textarea } from "@/components/ui/textarea";

interface JobForm {
  title: string;
  category: string;
  slug: string;
  seo: { metaTitle: string; metaDescription: string; script: string };
  specs: {
    location: string;
    experience: string;
    type: string;
  };
}

export default function JobEditPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const isNew = params.id === "new";

  const { register, handleSubmit, setValue, control, watch, getValues } =
    useForm<JobForm>();
  const { isDirty, markClean, changes } = useUnsavedChanges(control, getValues);
  const [content, setContent] = useState("");
  // editor HTML as last loaded/saved (set by TinyEditor once initialised)
  const [savedContent, setSavedContent] = useState<string | null>(null);
  const contentDirty = savedContent !== null && content !== savedContent;
  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);

  const fetchJob = async () => {
    try {
      const res = await fetch(`/api/admin/careers/jobs/${params.id}`);
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType?.includes("application/json")) {
        toast.error("Failed to load job");
        return;
      }
      const { data } = await res.json();
      setValue("title", data.title);
      setValue("category", data.category);
      setValue("slug", data.slug);
      setValue("seo.metaTitle", data.seo?.metaTitle || "");
      setValue("seo.metaDescription", data.seo?.metaDescription || "");
      setValue("seo.script", data.seo?.script || "");
      setValue("specs", data.specs);
      setContent(data.content || "");
    } catch (e) {
      console.error(e);
      toast.error("Failed to load job");
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (formData: JobForm) => {
    setIsSaving(true);
    try {
      const payload = { ...formData, content };
      const res = await fetch(
        isNew
          ? "/api/admin/careers/jobs"
          : `/api/admin/careers/jobs/${params.id}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const { message } = await res.json();
      if (res.ok) {
        toast.success(message || "Job saved");
        markClean();
        setSavedContent(content);
        router.push("/4bm-4dm1n/careers");
      } else {
        toast.error(message || "Failed to save job");
      }
    } catch (e) {
      console.error(e);
      toast.error("Something went wrong");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    // baseline once the job (if editing) is in the form; a new job starts empty
    if (isNew) markClean();
    else fetchJob().finally(markClean);
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <AdminVisitLink
        // Job detail pages are hidden; jobs only appear in the careers page form.
        href={isNew ? null : "/careers"}
        title={watch("title") || (isNew ? "New Job" : null)}
      />
      <AdminLoadable loading={isLoading}>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
        <AdminItemContainer defaultOpen>
          <Label main>Job Details</Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title">
                <Input {...register("title")} placeholder="Job Title" />
              </AdminField>
              <AdminField label="Category">
                <Input {...register("category")} placeholder="Category" />
              </AdminField>
              <AdminField label="Slug" full>
                <div className="flex gap-2">
                  <Input {...register("slug")} placeholder="job-slug" />
                  <Button
                    addItem
                    onClick={() =>
                      setValue(
                        "slug",
                        watch("title").toLowerCase().replace(/\s+/g, "-"),
                      )
                    }
                    type="button"
                  >
                    Generate
                  </Button>
                </div>
              </AdminField>
            </AdminFieldGrid>
            <AdminSubsection title="Specs">
              <AdminFieldGrid cols={3}>
                <AdminField label="Location">
                  <Input
                    {...register("specs.location")}
                    placeholder="Kochi, Kerala"
                  />
                </AdminField>
                <AdminField label="Experience">
                  <Input
                    {...register("specs.experience")}
                    placeholder="2-4 years"
                  />
                </AdminField>
                <AdminField label="Type">
                  <Input {...register("specs.type")} placeholder="Full Time" />
                </AdminField>
              </AdminFieldGrid>
            </AdminSubsection>
          </AdminSectionBody>
        </AdminItemContainer>

        <AdminItemContainer>
          <Label main>Content</Label>
          <AdminSectionBody>
            <TinyEditor
              newsContent={content}
              setNewsContent={setContent}
              isLoading={isLoading}
              onReady={setSavedContent}
            />
          </AdminSectionBody>
        </AdminItemContainer>

        {/* SEO */}
        <AdminItemContainer>
          <Label main>SEO</Label>
          <AdminSectionBody>
            <AdminFieldGrid cols={1}>
              <AdminField label="Meta Title">
                <Input {...register("seo.metaTitle")} placeholder="Meta Title" />
              </AdminField>
              <AdminField label="Meta Description">
                <Input
                  {...register("seo.metaDescription")}
                  placeholder="Meta Description"
                />
              </AdminField>
              <AdminField label="Script" full>
                <Textarea
                  {...register("seo.script")}
                  placeholder='e.g. <script type="application/ld+json">{ ... }</script>'
                />
              </AdminField>
            </AdminFieldGrid>
          </AdminSectionBody>
        </AdminItemContainer>

        <AdminPageActions
          isDirty={isDirty || contentDirty}
          changes={
            contentDirty ? [...changes, { section: "Content", fields: [] }] : changes
          }
        >
          <AdminSubmitButton saving={isSaving} label="Save Job" />
        </AdminPageActions>
      </form>
      </AdminLoadable>
    </div>
  );
}
