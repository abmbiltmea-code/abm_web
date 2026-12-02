"use client";


import AdminLoadable from "@/app/components/admin/common/AdminLoadable";
import AdminVisitLink from "@/app/components/admin/common/AdminVisitLink";
import AdminPageActions from "@/app/components/admin/common/AdminPageActions";
import AdminSubmitButton from "@/app/components/admin/common/AdminSubmitButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { ImageUploader } from "@/components/ui/image-uploader";
import { Textarea } from "@/components/ui/textarea";
import AdminItemContainer from "@/app/components/admin/common/AdminItemContainer";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import TinyEditor from "../common/TinyMceEditor";
import { useUnsavedChanges } from "@/app/components/admin/common/useUnsavedChanges";
import {
  AdminField,
  AdminFieldGrid,
  AdminRepeater,
  AdminRepeaterItem,
  AdminSectionBody,
  AdminSubsection,
} from "@/app/components/admin/common/AdminLayout";

interface DivisionForm {
  name: string;
  isHidden: boolean;
  slug: string;

  seo: { metaTitle: string; metaDescription: string; script: string };
  homePageSection: {
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    buttonLink: string;
  };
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
    title: string;
    image: string;
    imageAlt: string;
    content: string;
  };
  thirdSection: {
    isHidden: boolean;
    sectionLabel: string;
    title: string;
    items: {
      title: string;
      description: string;
      image: string;
      imageAlt: string;
    }[];
  };
  fourthSection: {
    isHidden: boolean;
    sectionLabel: string;
    title: string;
    items: { icon: string; iconAlt: string; title: string }[];
  };
  fifthSection: {
    isHidden: boolean;
    sectionLabel: string;
    title: string;
    description: string;
    items: {
      title: string;
      description: string;
      image: string;
      imageAlt: string;
    }[];
  };
  sixthSection: {
    isHidden: boolean;
    title: string;
    button: { text: string; link: string };
  };
  seventhSection: {
    isHidden: boolean;
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    button: { text: string; link: string };
  };
}

export default function DivisionDetail() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const isNew = params.id === "new";

  const { register, handleSubmit, setValue, control, watch, getValues } =
    useForm<DivisionForm>();
  const { isDirty, markClean, changes } = useUnsavedChanges(control, getValues);
  const [isSaving, setIsSaving] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(!isNew);

  const {
    fields: thirdItems,
    append: appendThird,
    remove: removeThird,
    replace: replaceThird,
  } = useFieldArray({ control, name: "thirdSection.items" });

  const {
    fields: fourthItems,
    append: appendFourth,
    remove: removeFourth,
    replace: replaceFourth,
  } = useFieldArray({ control, name: "fourthSection.items" });

  const {
    fields: fifthItems,
    append: appendFifth,
    remove: removeFifth,
    replace: replaceFifth,
  } = useFieldArray({ control, name: "fifthSection.items" });

  const fetchDivision = async () => {
    try {
      const res = await fetch(`/api/admin/divisions/${params.id}`);
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType?.includes("application/json")) {
        toast.error("Failed to load division");
        return;
      }
      const { data } = await res.json();
      setValue("name", data.name);
      setValue("isHidden", data.isHidden ?? false);
      setValue("slug", data.slug);
      setValue("seo", data.seo);
      setValue("homePageSection", data.homePageSection);
      setValue("bannerSection", data.bannerSection);
      setValue("firstSection", data.firstSection);
      setValue("secondSection", data.secondSection);
      setValue("thirdSection.isHidden", data.thirdSection?.isHidden);
      setValue("thirdSection.sectionLabel", data.thirdSection?.sectionLabel);
      setValue("thirdSection.title", data.thirdSection?.title);
      setValue("fourthSection.isHidden", data.fourthSection?.isHidden);
      setValue("fourthSection.sectionLabel", data.fourthSection?.sectionLabel);
      setValue("fourthSection.title", data.fourthSection?.title);
      setValue("fifthSection.isHidden", data.fifthSection?.isHidden);
      setValue("fifthSection.sectionLabel", data.fifthSection?.sectionLabel);
      setValue("fifthSection.title", data.fifthSection?.title);
      setValue("fifthSection.description", data.fifthSection?.description);
      setValue("sixthSection", data.sixthSection);
      setValue("seventhSection", data.seventhSection);

      replaceThird(data.thirdSection?.items || []);
      replaceFourth(data.fourthSection?.items || []);
      replaceFifth(data.fifthSection?.items || []);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load division");
    }
  };

  const onSubmit = async (formData: DivisionForm) => {
    setIsSaving(true);
    try {
      const res = await fetch(
        isNew ? "/api/admin/divisions" : `/api/admin/divisions/${params.id}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        },
      );
      const { message } = await res.json();
      if (res.ok) {
        toast.success(message || "Division saved");
        markClean();
        router.push("/4bm-4dm1n/divisions");
      } else {
        toast.error(message || "Failed to save division");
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
      Promise.resolve().then(markClean);
      return;
    }
    fetchDivision().finally(() => {
      setIsPageLoading(false);
      markClean();
    });
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <AdminVisitLink
        href={isNew ? null : watch("slug") ? `/division/${watch("slug")}` : null}
        title={watch("name") || (isNew ? "New Division" : null)}
      />
      <AdminLoadable loading={isPageLoading}>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
        <AdminItemContainer defaultOpen>
          <Label main>Division Name</Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Name">
                <Input
                  {...register("name")}
                  placeholder="e.g. Real Estate Division"
                />
              </AdminField>
              <AdminField label="Slug">
                <div className="flex gap-2">
                  <Input
                    {...register("slug")}
                    placeholder="e.g. real-estate-division"
                  />
                  <Button
                    addItem
                    onClick={() =>
                      setValue(
                        "slug",
                        watch("name").toLowerCase().replace(/\s+/g, "-"),
                      )
                    }
                    type="button"
                  >
                    Generate
                  </Button>
                </div>
              </AdminField>
            </AdminFieldGrid>
          </AdminSectionBody>
        </AdminItemContainer>

        <AdminItemContainer>
          <Label main>Home Page Section</Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title">
                <Input
                  {...register("homePageSection.title")}
                  placeholder="e.g. Construction"
                />
              </AdminField>
              <AdminField label="Button Link">
                <Input
                  {...register("homePageSection.buttonLink")}
                  placeholder="e.g. /divison/construction"
                />
              </AdminField>
              <AdminField label="Description" full>
                <Input
                  {...register("homePageSection.description")}
                  placeholder="e.g. We provide comprehensive construction services"
                />
              </AdminField>
              <AdminField label="Image">
                <Controller
                  name="homePageSection.image"
                  control={control}
                  render={({ field }) => (
                    <ImageUploader value={field.value} onChange={field.onChange} />
                  )}
                />
              </AdminField>
              <AdminField label="Alt Tag">
                <Input
                  {...register("homePageSection.imageAlt")}
                  placeholder="e.g. Banner Image"
                />
              </AdminField>
            </AdminFieldGrid>
          </AdminSectionBody>
        </AdminItemContainer>

        {/* Banner Section */}
        <AdminItemContainer>
          <Label
            main
            isHidden={watch("bannerSection.isHidden")}
            onToggleHidden={() =>
              setValue(
                "bannerSection.isHidden",
                !watch("bannerSection.isHidden"),
              )
            }
          >
            Banner Section
          </Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title" full>
                <Input {...register("bannerSection.title")} placeholder="Title" />
              </AdminField>
              <AdminField label="Image">
                <Controller
                  name="bannerSection.image"
                  control={control}
                  render={({ field }) => (
                    <ImageUploader value={field.value} onChange={field.onChange} />
                  )}
                />
              </AdminField>
              <AdminField label="Alt Tag">
                <Input {...register("bannerSection.imageAlt")} placeholder="Alt Tag" />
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
            <AdminFieldGrid>
              <AdminField label="Title" full>
                <Input {...register("secondSection.title")} placeholder="Title" />
              </AdminField>
              <AdminField label="Content" full>
                <Controller
                  name="secondSection.content"
                  control={control}
                  render={({ field }) => (
                    <TinyEditor
                      setNewsContent={field.onChange}
                      newsContent={field.value}
                    />
                  )}
                />
              </AdminField>
              <AdminField label="Image">
                <Controller
                  name="secondSection.image"
                  control={control}
                  render={({ field }) => (
                    <ImageUploader value={field.value} onChange={field.onChange} />
                  )}
                />
              </AdminField>
              <AdminField label="Alt Tag">
                <Input {...register("secondSection.imageAlt")} placeholder="Alt Tag" />
              </AdminField>
            </AdminFieldGrid>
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
              <AdminField label="Section Label">
                <Input
                  {...register("thirdSection.sectionLabel")}
                  placeholder="Section Label"
                />
              </AdminField>
              <AdminField label="Title">
                <Input {...register("thirdSection.title")} placeholder="Title" />
              </AdminField>
            </AdminFieldGrid>
            <AdminRepeater
              title="Items"
              count={thirdItems.length}
              onAdd={() =>
                appendThird({
                  title: "",
                  description: "",
                  image: "",
                  imageAlt: "",
                })
              }
              addLabel="Add item"
              cols={2}
            >
              {thirdItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Item"
                  onRemove={() => removeThird(index)}
                >
                  <AdminFieldGrid>
                    <AdminField label="Image">
                      <Controller
                        name={`thirdSection.items.${index}.image`}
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
                      <Input
                        {...register(`thirdSection.items.${index}.imageAlt`)}
                        placeholder="Image Alt"
                      />
                    </AdminField>
                    <AdminField label="Title" full>
                      <Input
                        {...register(`thirdSection.items.${index}.title`)}
                        placeholder="Title"
                      />
                    </AdminField>
                    <AdminField label="Description" full>
                      <Textarea
                        {...register(`thirdSection.items.${index}.description`)}
                        placeholder="Description"
                      />
                    </AdminField>
                  </AdminFieldGrid>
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
              <AdminField label="Section Label">
                <Input
                  {...register("fourthSection.sectionLabel")}
                  placeholder="Section Label"
                />
              </AdminField>
              <AdminField label="Title">
                <Input {...register("fourthSection.title")} placeholder="Title" />
              </AdminField>
            </AdminFieldGrid>
            <AdminRepeater
              title="Items"
              count={fourthItems.length}
              onAdd={() => appendFourth({ icon: "", iconAlt: "", title: "" })}
              addLabel="Add item"
              cols={4}
            >
              {fourthItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Item"
                  onRemove={() => removeFourth(index)}
                >
                  <AdminField label="Icon">
                    <Controller
                      name={`fourthSection.items.${index}.icon`}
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
                  <AdminField label="Icon Alt">
                    <Input
                      {...register(`fourthSection.items.${index}.iconAlt`)}
                      placeholder="Icon Alt"
                    />
                  </AdminField>
                  <AdminField label="Title">
                    <Input
                      {...register(`fourthSection.items.${index}.title`)}
                      placeholder="Title"
                    />
                  </AdminField>
                </AdminRepeaterItem>
              ))}
            </AdminRepeater>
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
              <AdminField label="Section Label">
                <Input
                  {...register("fifthSection.sectionLabel")}
                  placeholder="Section Label"
                />
              </AdminField>
              <AdminField label="Title">
                <Input {...register("fifthSection.title")} placeholder="Title" />
              </AdminField>
              <AdminField label="Description" full>
                <Textarea
                  {...register("fifthSection.description")}
                  placeholder="Description"
                />
              </AdminField>
            </AdminFieldGrid>
            <AdminRepeater
              title="Items"
              count={fifthItems.length}
              onAdd={() =>
                appendFifth({
                  title: "",
                  description: "",
                  image: "",
                  imageAlt: "",
                })
              }
              addLabel="Add item"
              cols={2}
            >
              {fifthItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Item"
                  onRemove={() => removeFifth(index)}
                >
                  <AdminFieldGrid>
                    <AdminField label="Image">
                      <Controller
                        name={`fifthSection.items.${index}.image`}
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
                      <Input
                        {...register(`fifthSection.items.${index}.imageAlt`)}
                        placeholder="Image Alt"
                      />
                    </AdminField>
                    <AdminField label="Title" full>
                      <Input
                        {...register(`fifthSection.items.${index}.title`)}
                        placeholder="Title"
                      />
                    </AdminField>
                    <AdminField label="Description" full>
                      <Textarea
                        {...register(`fifthSection.items.${index}.description`)}
                        placeholder="Description"
                      />
                    </AdminField>
                  </AdminFieldGrid>
                </AdminRepeaterItem>
              ))}
            </AdminRepeater>
          </AdminSectionBody>
        </AdminItemContainer>

        {/* Sixth Section */}
        <AdminItemContainer>
          <Label
            main
            isHidden={watch("sixthSection.isHidden")}
            onToggleHidden={() =>
              setValue("sixthSection.isHidden", !watch("sixthSection.isHidden"))
            }
          >
            Sixth Section
          </Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title" full>
                <Input {...register("sixthSection.title")} placeholder="Title" />
              </AdminField>
            </AdminFieldGrid>
            <AdminSubsection title="Button">
              <AdminFieldGrid>
                <AdminField label="Button Text">
                  <Input
                    {...register("sixthSection.button.text")}
                    placeholder="Button Text"
                  />
                </AdminField>
                <AdminField label="Button Link">
                  <Input
                    {...register("sixthSection.button.link")}
                    placeholder="/link"
                  />
                </AdminField>
              </AdminFieldGrid>
            </AdminSubsection>
          </AdminSectionBody>
        </AdminItemContainer>

        {/* Seventh Section */}
        <AdminItemContainer>
          <Label
            main
            isHidden={watch("seventhSection.isHidden")}
            onToggleHidden={() =>
              setValue(
                "seventhSection.isHidden",
                !watch("seventhSection.isHidden"),
              )
            }
          >
            Seventh Section
          </Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title" full>
                <Input {...register("seventhSection.title")} placeholder="Title" />
              </AdminField>
              <AdminField label="Description" full>
                <Textarea
                  {...register("seventhSection.description")}
                  placeholder="Description"
                />
              </AdminField>
              <AdminField label="Image">
                <ImageUploader
                  value={watch("seventhSection.image")}
                  onChange={(value) => setValue("seventhSection.image", value)}
                />
              </AdminField>
              <AdminField label="Image Alt">
                <Input
                  {...register("seventhSection.imageAlt")}
                  placeholder="Image Alt"
                />
              </AdminField>
            </AdminFieldGrid>
            <AdminSubsection title="Button">
              <AdminFieldGrid>
                <AdminField label="Button Text">
                  <Input
                    {...register("seventhSection.button.text")}
                    placeholder="Button Text"
                  />
                </AdminField>
                <AdminField label="Button Link">
                  <Input
                    {...register("seventhSection.button.link")}
                    placeholder="/link"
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
          <AdminSubmitButton saving={isSaving} label="Save Division" />
        </AdminPageActions>
      </form>
      </AdminLoadable>
    </div>
  );
}
