"use client";


import AdminLoadable from "@/app/components/admin/common/AdminLoadable";
import AdminVisitLink from "@/app/components/admin/common/AdminVisitLink";
import AdminPageActions from "@/app/components/admin/common/AdminPageActions";
import AdminSubmitButton from "@/app/components/admin/common/AdminSubmitButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import AdminSelect from "@/app/components/admin/common/AdminSelect";
import { Controller, useForm } from "react-hook-form";
import {
  AdminField,
  AdminFieldGrid,
  AdminSectionBody,
  AdminSubsection,
} from "@/app/components/admin/common/AdminLayout";
import { useUnsavedChanges } from "@/app/components/admin/common/useUnsavedChanges";
import { ImageUploader } from "@/components/ui/image-uploader";
import AdminItemContainer from "@/app/components/admin/common/AdminItemContainer";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import TinyEditor from "../common/TinyMceEditor";
import { Textarea } from "@/components/ui/textarea";

interface Category {
  _id: string;
  title: string;
}

interface NewsItemForm {
  title: string;
  slug: string;
  seo: { metaTitle: string; metaDescription: string; script: string };
  category: string;
  date: string;
  thumbImage: string;
  thumbImageAlt: string;
  cta: {
    isHidden: boolean;
    title: string;
    description: string;
    image: string;
    imageAlt: string;
  };
}

export default function NewsItemDetail() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const isNew = params.id === "new";

  const { register, handleSubmit, setValue, control, watch, getValues } =
    useForm<NewsItemForm>();
  const { isDirty, markClean, changes } = useUnsavedChanges(control, getValues);
  const [content, setContent] = useState("");
  // editor HTML as last loaded/saved (set by TinyEditor once initialised)
  const [savedContent, setSavedContent] = useState<string | null>(null);
  const contentDirty = savedContent !== null && content !== savedContent;
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/admin/news");
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType?.includes("application/json")) return;
      const { data } = await res.json();
      setCategories(data.categories || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchItem = async () => {
    try {
      const res = await fetch(`/api/admin/news/items/${params.id}`);
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType?.includes("application/json")) {
        toast.error("Failed to load news item");
        return;
      }
      const { data } = await res.json();
      setValue("title", data.title);
      setValue("slug", data.slug);
      setValue("seo.metaTitle", data.seo?.metaTitle || "");
      setValue("seo.metaDescription", data.seo?.metaDescription || "");
      setValue("seo.script", data.seo?.script || "");
      setValue("category", data.category || "");
      setValue(
        "date",
        data.date ? new Date(data.date).toISOString().split("T")[0] : "",
      );
      setValue("thumbImage", data.thumbImage);
      setValue("thumbImageAlt", data.thumbImageAlt);
      setContent(data.content || "");
      setValue("cta.isHidden", data.cta?.isHidden ?? false);
      setValue("cta.title", data.cta?.title || "");
      setValue("cta.description", data.cta?.description || "");
      setValue("cta.image", data.cta?.image || "");
      setValue("cta.imageAlt", data.cta?.imageAlt || "");
    } catch (e) {
      console.error(e);
      toast.error("Failed to load news item");
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (formData: NewsItemForm) => {
    setIsSaving(true);
    try {
      const payload = { ...formData, content };
      const res = await fetch(
        isNew ? "/api/admin/news/items" : `/api/admin/news/items/${params.id}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const { message } = await res.json();
      if (res.ok) {
        toast.success(message || "News item saved");
        markClean();
        setSavedContent(content);
        router.push("/4bm-4dm1n/news");
      } else {
        toast.error(message || "Failed to save news item");
      }
    } catch (e) {
      console.error(e);
      toast.error("Something went wrong");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    // baseline once the category options and the article (if editing) are in the form
    Promise.all([fetchCategories(), isNew ? null : fetchItem()]).finally(
      markClean,
    );
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <AdminVisitLink
        href={isNew ? null : watch("slug") ? `/news-and-media/${watch("slug")}` : null}
        title={watch("title") || (isNew ? "New Article" : null)}
      />
      <AdminLoadable loading={isLoading}>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
        <AdminItemContainer defaultOpen>
          <Label main>News Details</Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title">
                <Input {...register("title")} placeholder="News Title" />
              </AdminField>
              <AdminField label="Slug">
                <div className="flex gap-2">
                  <Input {...register("slug")} placeholder="news-slug" />
                  <Button
                    type="button"
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() =>
                      setValue(
                        "slug",
                        watch("title")
                          .trim()
                          .toLowerCase()
                          .replace(/[^a-z0-9\s-]/g, "")
                          .replace(/\s+/g, "-"),
                      )
                    }
                  >
                    Generate
                  </Button>
                </div>
              </AdminField>
              <AdminField label="Category">
                <Controller
                  name="category"
                  control={control}
                  render={({ field }) => (
                    <AdminSelect
                      value={field.value}
                      onChange={field.onChange}
                      emptyLabel="Uncategorized"
                      options={categories.map((c) => ({ value: c._id, label: c.title }))}
                    />
                  )}
                />
              </AdminField>
              <AdminField label="Date">
                <Input type="date" {...register("date")} />
              </AdminField>
            </AdminFieldGrid>
            <AdminSubsection title="Thumbnail">
              <AdminFieldGrid>
                <AdminField label="Image">
                  <Controller
                    name="thumbImage"
                    control={control}
                    render={({ field }) => (
                      <ImageUploader value={field.value} onChange={field.onChange} />
                    )}
                  />
                </AdminField>
                <AdminField label="Thumbnail Alt">
                  <Input {...register("thumbImageAlt")} placeholder="Thumbnail Alt" />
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

        <AdminItemContainer>
          <Label
            main
            isHidden={watch("cta.isHidden")}
            onToggleHidden={() =>
              setValue("cta.isHidden", !watch("cta.isHidden"))
            }
          >
            CTA Section
          </Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title" full>
                <Input {...register("cta.title")} placeholder="Title" />
              </AdminField>
              <AdminField label="Description" full>
                <Textarea
                  {...register("cta.description")}
                  placeholder="Description"
                />
              </AdminField>
              <AdminField label="Image">
                <Controller
                  name={`cta.image`}
                  control={control}
                  render={({ field }) => (
                    <ImageUploader
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </AdminField>
              <AdminField label="Image Alt">
                <Input {...register(`cta.imageAlt`)} placeholder="Image Alt" />
              </AdminField>
            </AdminFieldGrid>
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
          <AdminSubmitButton saving={isSaving} label="Save News" />
        </AdminPageActions>
      </form>
      </AdminLoadable>
    </div>
  );
}
