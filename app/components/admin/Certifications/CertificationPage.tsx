"use client";


import AdminLoadable from "@/app/components/admin/common/AdminLoadable";
import AdminPageActions from "@/app/components/admin/common/AdminPageActions";
import AdminSubmitButton from "@/app/components/admin/common/AdminSubmitButton";
import {
  AdminField,
  AdminFieldGrid,
  AdminRepeater,
  AdminRepeaterItem,
  AdminSectionBody,
  AdminSubsection,
} from "@/app/components/admin/common/AdminLayout";
import { useUnsavedChanges } from "@/app/components/admin/common/useUnsavedChanges";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { ImageUploader } from "@/components/ui/image-uploader";
import { Textarea } from "@/components/ui/textarea";
import AdminItemContainer from "@/app/components/admin/common/AdminItemContainer";
import { toast } from "sonner";
import { useEffect, useState } from "react";

interface CertificationsForm {
  seo: { metaTitle: string; metaDescription: string; script: string };
  bannerSection: {
    isHidden: boolean;
    image: string;
    imageAlt: string;
    title: string;
  };
  firstSection: {
    isHidden: boolean;
    sectionLabel: string;
    title: string;
    description: string;
  };
  secondSection: {
    isHidden: boolean;
    items: {
      image: string;
      imageAlt: string;
      title: string;
      label: string;
    }[];
  };
  thirdSection: {
    isHidden: boolean;
    title: string;
    items: {
      icon: string;
      iconAlt: string;
      title: string;
    }[];
  };
  fourthSection: {
    isHidden: boolean;
    title: string;
    button: { text: string; link: string };
  };
  fifthSection: {
    isHidden: boolean;
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    button: { text: string; link: string };
  };
}

export default function CertificationsDetail() {
  const { register, handleSubmit, setValue, getValues, control, watch, formState: { isSubmitting } } =
    useForm<CertificationsForm>();

  const { isDirty, markClean, changes } = useUnsavedChanges(control, getValues);

  const {
    fields: secondItems,
    append: appendSecond,
    remove: removeSecond,
    replace: replaceSecond,
  } = useFieldArray({ control, name: "secondSection.items" });

  const {
    fields: thirdItems,
    append: appendThird,
    remove: removeThird,
    replace: replaceThird,
  } = useFieldArray({ control, name: "thirdSection.items" });

  const fetchData = async () => {
    try {
      const res = await fetch("/api/admin/certifications");
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType?.includes("application/json")) {
        toast.error("Failed to load certifications data");
        return;
      }

      const { data } = await res.json();
      setValue("seo", data.seo);
      setValue("bannerSection", data.bannerSection);
      setValue("firstSection", data.firstSection);
      setValue("secondSection.isHidden", data.secondSection?.isHidden);
      setValue("thirdSection.isHidden", data.thirdSection?.isHidden);
      setValue("thirdSection.title", data.thirdSection?.title);
      setValue("fourthSection", data.fourthSection);
      setValue("fifthSection", data.fifthSection);

      replaceSecond(data.secondSection?.items || []);
      replaceThird(data.thirdSection?.items || []);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load certifications data");
    }
  };

  const onSubmit = async (data: CertificationsForm) => {
    try {
      const res = await fetch("/api/admin/certifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const { message } = await res.json();
      if (res.ok) {
        toast.success(message);
        markClean();
      } else {
        toast.error(message);
      }
    } catch (e) {
      console.error(e);
      toast.error("Something went wrong");
    }
  };

  const [isPageLoading, setIsPageLoading] = useState(true);

  useEffect(() => {
    fetchData().finally(() => {
      setIsPageLoading(false);
      markClean();
    });
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <AdminLoadable loading={isPageLoading}>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
        {/* Banner Section */}
        <AdminItemContainer>
          <Label
            main
            isHidden={watch("bannerSection.isHidden")}
            onToggleHidden={() =>
              setValue("bannerSection.isHidden", !watch("bannerSection.isHidden"))
            }
          >
            Banner Section
          </Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title" full>
                <Input
                  {...register("bannerSection.title")}
                  placeholder="Title"
                />
              </AdminField>
              <AdminField label="Image">
                <Controller
                  name="bannerSection.image"
                  control={control}
                  render={({ field }) => (
                    <ImageUploader
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </AdminField>
              <AdminField label="Alt Tag">
                <Input
                  {...register("bannerSection.imageAlt")}
                  placeholder="Alt Tag"
                />
              </AdminField>
            </AdminFieldGrid>
          </AdminSectionBody>
        </AdminItemContainer>

        {/* First Section */}
        <AdminItemContainer>
          <Label
            main
            isHidden={watch("firstSection.isHidden")}
            onToggleHidden={() =>
              setValue("firstSection.isHidden", !watch("firstSection.isHidden"))
            }
          >
            First Section
          </Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Section Label">
                <Input
                  {...register("firstSection.sectionLabel")}
                  placeholder="Section Label"
                />
              </AdminField>
              <AdminField label="Title">
                <Input {...register("firstSection.title")} placeholder="Title" />
              </AdminField>
              <AdminField label="Description" full>
                <Textarea
                  {...register("firstSection.description")}
                  placeholder="Description"
                />
              </AdminField>
            </AdminFieldGrid>
          </AdminSectionBody>
        </AdminItemContainer>

        {/* Second Section */}
        <AdminItemContainer>
          <Label
            main
            isHidden={watch("secondSection.isHidden")}
            onToggleHidden={() =>
              setValue(
                "secondSection.isHidden",
                !watch("secondSection.isHidden"),
              )
            }
          >
            Second Section
          </Label>
          <AdminSectionBody>
            <AdminRepeater
              title="Certificates"
              count={secondItems.length}
              onAdd={() =>
                appendSecond({
                  image: "",
                  imageAlt: "",
                  title: "",
                  label: "",
                })
              }
              addLabel="Add certificate"
              cols={3}
            >
              {secondItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Certificate"
                  onRemove={() => removeSecond(index)}
                >
                  <AdminField label="Image">
                    <Controller
                      name={`secondSection.items.${index}.image`}
                      control={control}
                      render={({ field }) => (
                        <ImageUploader isLogo
                          value={field.value}
                          onChange={field.onChange}
                        />
                      )}
                    />
                  </AdminField>
                  <AdminField label="Image Alt">
                    <Input
                      {...register(`secondSection.items.${index}.imageAlt`)}
                      placeholder="Image Alt"
                    />
                  </AdminField>
                  <AdminField label="Title">
                    <Input
                      {...register(`secondSection.items.${index}.title`)}
                      placeholder="Title"
                    />
                  </AdminField>
                  <AdminField label="Label">
                    <Input
                      {...register(`secondSection.items.${index}.label`)}
                      placeholder="Label"
                    />
                  </AdminField>
                </AdminRepeaterItem>
              ))}
            </AdminRepeater>
          </AdminSectionBody>
        </AdminItemContainer>

        {/* Third Section */}
        <AdminItemContainer>
          <Label
            main
            isHidden={watch("thirdSection.isHidden")}
            onToggleHidden={() =>
              setValue("thirdSection.isHidden", !watch("thirdSection.isHidden"))
            }
          >
            Third Section
          </Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title" full>
                <Input {...register("thirdSection.title")} placeholder="Title" />
              </AdminField>
            </AdminFieldGrid>
            <AdminRepeater
              title="Items"
              count={thirdItems.length}
              onAdd={() =>
                appendThird({ icon: "", iconAlt: "", title: "" })
              }
              addLabel="Add item"
              cols={3}
            >
              {thirdItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Item"
                  onRemove={() => removeThird(index)}
                >
                  <AdminField label="Icon">
                    <Controller
                      name={`thirdSection.items.${index}.icon`}
                      control={control}
                      render={({ field }) => (
                        <ImageUploader isLogo previewBg="dark"
                          value={field.value}
                          onChange={field.onChange}
                        />
                      )}
                    />
                  </AdminField>
                  <AdminField label="Icon Alt">
                    <Input
                      {...register(`thirdSection.items.${index}.iconAlt`)}
                      placeholder="Icon Alt"
                    />
                  </AdminField>
                  <AdminField label="Title">
                    <Input
                      {...register(`thirdSection.items.${index}.title`)}
                      placeholder="Title"
                    />
                  </AdminField>
                </AdminRepeaterItem>
              ))}
            </AdminRepeater>
          </AdminSectionBody>
        </AdminItemContainer>

        {/* Fourth Section */}
        <AdminItemContainer>
          <Label
            main
            isHidden={watch("fourthSection.isHidden")}
            onToggleHidden={() =>
              setValue(
                "fourthSection.isHidden",
                !watch("fourthSection.isHidden"),
              )
            }
          >
            Fourth Section
          </Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title" full>
                <Input {...register("fourthSection.title")} placeholder="Title" />
              </AdminField>
            </AdminFieldGrid>
            <AdminSubsection title="Button">
              <AdminFieldGrid>
                <AdminField label="Button Text">
                  <Input
                    {...register("fourthSection.button.text")}
                    placeholder="Button Text"
                  />
                </AdminField>
                <AdminField label="Button Link">
                  <Input
                    {...register("fourthSection.button.link")}
                    placeholder="/link"
                  />
                </AdminField>
              </AdminFieldGrid>
            </AdminSubsection>
          </AdminSectionBody>
        </AdminItemContainer>

        {/* Fifth Section */}
        <AdminItemContainer>
          <Label
            main
            isHidden={watch("fifthSection.isHidden")}
            onToggleHidden={() =>
              setValue("fifthSection.isHidden", !watch("fifthSection.isHidden"))
            }
          >
            Fifth Section
          </Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title" full>
                <Input {...register("fifthSection.title")} placeholder="Title" />
              </AdminField>
              <AdminField label="Description" full>
                <Textarea
                  {...register("fifthSection.description")}
                  placeholder="Description"
                />
              </AdminField>
            </AdminFieldGrid>
            <AdminSubsection title="Button">
              <AdminFieldGrid>
                <AdminField label="Button Text">
                  <Input
                    {...register("fifthSection.button.text")}
                    placeholder="Button Text"
                  />
                </AdminField>
                <AdminField label="Button Link">
                  <Input
                    {...register("fifthSection.button.link")}
                    placeholder="/link"
                  />
                </AdminField>
              </AdminFieldGrid>
            </AdminSubsection>
            <AdminSubsection title="Image">
              <AdminFieldGrid>
                <AdminField label="Image">
                  <Controller
                    name="fifthSection.image"
                    control={control}
                    render={({ field }) => (
                      <ImageUploader
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </AdminField>
                <AdminField label="Alt Tag">
                  <Input
                    {...register("fifthSection.imageAlt")}
                    placeholder="Alt Tag"
                  />
                </AdminField>
              </AdminFieldGrid>
            </AdminSubsection>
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
                <Textarea {...register("seo.script")} placeholder="Script" />
              </AdminField>
            </AdminFieldGrid>
          </AdminSectionBody>
        </AdminItemContainer>

        <AdminPageActions isDirty={isDirty} changes={changes}>
          <AdminSubmitButton saving={isSubmitting} />
        </AdminPageActions>
      </form>
      </AdminLoadable>
    </div>
  );
}
