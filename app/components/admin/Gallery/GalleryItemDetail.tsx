"use client";


import AdminLoadable from "@/app/components/admin/common/AdminLoadable";
import AdminVisitLink from "@/app/components/admin/common/AdminVisitLink";
import AdminPageActions from "@/app/components/admin/common/AdminPageActions";
import AdminSubmitButton from "@/app/components/admin/common/AdminSubmitButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AdminSelect from "@/app/components/admin/common/AdminSelect";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import {
  AdminField,
  AdminFieldGrid,
  AdminRepeater,
  AdminRepeaterItem,
  AdminSectionBody,
} from "@/app/components/admin/common/AdminLayout";
import { useUnsavedChanges } from "@/app/components/admin/common/useUnsavedChanges";
import { ImageUploader } from "@/components/ui/image-uploader";
import AdminItemContainer from "@/app/components/admin/common/AdminItemContainer";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface Category {
  _id: string;
  title: string;
}

interface GalleryItemForm {
  title: string;
  category: string;
  images: { url: string; alt: string }[];
}

export default function GalleryItemDetail() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const isNew = params.id === "new";

  const { register, handleSubmit, setValue, control, watch, getValues } =
    useForm<GalleryItemForm>({
      defaultValues: { images: [] },
    });
  const { isDirty, markClean, changes } = useUnsavedChanges(control, getValues);
  const { fields, append, remove } = useFieldArray({
    control,
    name: "images",
  });

  const [categories, setCategories] = useState<Category[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(true);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/admin/gallery");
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
      const res = await fetch(`/api/admin/gallery/items/${params.id}`);
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType?.includes("application/json")) {
        toast.error("Failed to load item");
        return;
      }
      const { data } = await res.json();
      setValue("title", data.title);
      setValue("category", data.category || "");
      setValue("images", data.images || []);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load item");
    }
  };

  const onSubmit = async (formData: GalleryItemForm) => {
    if (!formData.category) {
      toast.error("Please select a category");
      return;
    }
    setIsSaving(true);
    try {
      const res = await fetch(
        isNew
          ? "/api/admin/gallery/items"
          : `/api/admin/gallery/items/${params.id}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        },
      );
      const { message } = await res.json();
      if (res.ok) {
        toast.success(message || "Item saved");
        markClean();
        router.push("/4bm-4dm1n/gallery");
      } else {
        toast.error(message || "Failed to save item");
      }
    } catch (e) {
      console.error(e);
      toast.error("Something went wrong");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    Promise.all([fetchCategories(), isNew ? null : fetchItem()]).finally(() => {
      setIsPageLoading(false);
      markClean();
    });
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <AdminVisitLink
        href={isNew ? null : "/gallery"}
        title={watch("title") || (isNew ? "New Album" : null)}
      />
      <AdminLoadable loading={isPageLoading}>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
        <AdminItemContainer defaultOpen>
          <Label main>Item Details</Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title">
                <Input {...register("title")} placeholder="Item Title" />
              </AdminField>
              <AdminField label="Category">
                <Controller
                  name="category"
                  control={control}
                  render={({ field }) => (
                    <AdminSelect
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Select category"
                      options={categories.map((c) => ({ value: c._id, label: c.title }))}
                    />
                  )}
                />
              </AdminField>
            </AdminFieldGrid>
          </AdminSectionBody>
        </AdminItemContainer>

        <AdminItemContainer>
          <Label main>Images</Label>
          <AdminSectionBody>
            <AdminRepeater
              title="Images"
              count={fields.length}
              onAdd={() => append({ url: "", alt: "" })}
              addLabel="Add Image"
              cols={4}
              emptyText="No images yet."
            >
              {fields.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Image"
                  onRemove={() => remove(index)}
                >
                  <Controller
                    name={`images.${index}.url`}
                    control={control}
                    render={({ field }) => (
                      <ImageUploader
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                  <AdminField label="Alt Text">
                    <Input
                      {...register(`images.${index}.alt`)}
                      placeholder="Image alt text"
                    />
                  </AdminField>
                </AdminRepeaterItem>
              ))}
            </AdminRepeater>
          </AdminSectionBody>
        </AdminItemContainer>

        <AdminPageActions isDirty={isDirty} changes={changes}>
          <AdminSubmitButton saving={isSaving} label="Save Item" />
        </AdminPageActions>
      </form>
      </AdminLoadable>
    </div>
  );
}
