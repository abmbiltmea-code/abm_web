"use client";


import AdminLoadable from "@/app/components/admin/common/AdminLoadable";
import AdminVisitLink from "@/app/components/admin/common/AdminVisitLink";
import AdminPageActions from "@/app/components/admin/common/AdminPageActions";
import AdminSubmitButton from "@/app/components/admin/common/AdminSubmitButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Controller, useForm } from "react-hook-form";
import { ImageUploader } from "@/components/ui/image-uploader";
import { Textarea } from "@/components/ui/textarea";
import AdminItemContainer from "@/app/components/admin/common/AdminItemContainer";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  AdminField,
  AdminFieldGrid,
  AdminSectionBody,
  AdminSubsection,
} from "@/app/components/admin/common/AdminLayout";
import { useUnsavedChanges } from "@/app/components/admin/common/useUnsavedChanges";

interface SectorForm {
  isHidden: boolean;
  title: string;
  description: string;
  thumbnail: string;
  thumbnailAlt: string;
  button: {
    text: string;
    link: string;
  };
  homePageImage: string;
  homePageImageAlt: string;
  homePageIcon: string;
  homePageIconAlt: string;
  homePageButton: {
    text: string;
    link: string;
  };
  homePageDescription: string;
}

export default function SectorItemDetail() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const isNew = params.id === "new";

  const { register, handleSubmit, setValue, control, watch, getValues } =
    useForm<SectorForm>();
  const { isDirty, markClean, changes } = useUnsavedChanges(control, getValues);
  const [isSaving, setIsSaving] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(!isNew);

  const fetchSector = async () => {
    try {
      const res = await fetch(`/api/admin/sector/items/${params.id}`);
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType?.includes("application/json")) {
        toast.error("Failed to load sector");
        return;
      }
      const { data } = await res.json();
      setValue("isHidden", data.isHidden ?? false);
      setValue("title", data.title);
      setValue("description", data.description);
      setValue("thumbnail", data.thumbnail);
      setValue("thumbnailAlt", data.thumbnailAlt);
      setValue("button", data.button);
      setValue("homePageImage", data.homePageImage);
      setValue("homePageImageAlt", data.homePageImageAlt);
      setValue("homePageIcon", data.homePageIcon);
      setValue("homePageIconAlt", data.homePageIconAlt);
      setValue("homePageButton", data.homePageButton);
      setValue("homePageDescription", data.homePageDescription);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load sector");
    }
  };

  const onSubmit = async (formData: SectorForm) => {
    setIsSaving(true);
    try {
      const res = await fetch(
        isNew
          ? "/api/admin/sector/items"
          : `/api/admin/sector/items/${params.id}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        },
      );
      const { message } = await res.json();
      if (res.ok) {
        toast.success(message || "Sector saved");
        markClean();
        router.push("/4bm-4dm1n/sectors");
      } else {
        toast.error(message || "Failed to save sector");
      }
    } catch (e) {
      console.error(e);
      toast.error("Something went wrong");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    if (isNew) {
      markClean();
      return;
    }
    fetchSector().finally(() => {
      setIsPageLoading(false);
      markClean();
    });
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <AdminVisitLink
        href={isNew ? null : "/sectors"}
        title={watch("title") || (isNew ? "New Sector" : null)}
      />
      <AdminLoadable loading={isPageLoading}>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
        <AdminItemContainer defaultOpen>
          <Label main>Sector Details</Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title" full>
                <Input {...register("title")} placeholder="Sector Title" />
              </AdminField>
              <AdminField label="Description" full>
                <Textarea
                  {...register("description")}
                  placeholder="Description"
                />
              </AdminField>
            </AdminFieldGrid>
            <AdminSubsection title="Thumbnail">
              <AdminFieldGrid>
                <AdminField label="Thumbnail">
                  <Controller
                    name="thumbnail"
                    control={control}
                    render={({ field }) => (
                      <ImageUploader
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </AdminField>
                <AdminField label="Thumbnail Alt">
                  <Input
                    {...register("thumbnailAlt")}
                    placeholder="Thumbnail Alt"
                  />
                </AdminField>
              </AdminFieldGrid>
            </AdminSubsection>
            <AdminSubsection title="Button">
              <AdminFieldGrid>
                <AdminField label="Button Text">
                  <Input {...register("button.text")} placeholder="Learn More" />
                </AdminField>
                <AdminField label="Button Link">
                  <Input
                    {...register("button.link")}
                    placeholder="/projects?sector=Residential"
                  />
                </AdminField>
              </AdminFieldGrid>
            </AdminSubsection>
          </AdminSectionBody>
        </AdminItemContainer>

        <AdminItemContainer>
          <Label main>Home Page Sector Section</Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Home Page Image">
                <Controller
                  name="homePageImage"
                  control={control}
                  render={({ field }) => (
                    <ImageUploader
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </AdminField>
              <AdminField label="Home Page Icon">
                <Controller
                  name="homePageIcon"
                  control={control}
                  render={({ field }) => (
                    <ImageUploader
                      isLogo
                      previewBg="dark"
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </AdminField>
              <AdminField label="Image Alt">
                <Input
                  {...register("homePageImageAlt")}
                  placeholder="Image Alt"
                />
              </AdminField>
              <AdminField label="Icon Alt">
                <Input
                  {...register("homePageIconAlt")}
                  placeholder="Icon Alt"
                />
              </AdminField>
              <AdminField label="Home Page Description" full>
                <Textarea
                  {...register("homePageDescription")}
                  placeholder="Description shown on homepage"
                />
              </AdminField>
            </AdminFieldGrid>
            <AdminSubsection title="Home Page Button">
              <AdminFieldGrid>
                <AdminField label="Button Text">
                  <Input
                    {...register("homePageButton.text")}
                    placeholder="Explore"
                  />
                </AdminField>
                <AdminField label="Button Link">
                  <Input
                    {...register("homePageButton.link")}
                    placeholder="/projects?sector=Residential"
                  />
                </AdminField>
              </AdminFieldGrid>
            </AdminSubsection>
          </AdminSectionBody>
        </AdminItemContainer>

        <AdminPageActions isDirty={isDirty} changes={changes}>
          <AdminSubmitButton saving={isSaving} label="Save Sector" />
        </AdminPageActions>
      </form>
      </AdminLoadable>
    </div>
  );
}
