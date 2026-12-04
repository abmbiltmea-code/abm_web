"use client";


import AdminLoadable from "@/app/components/admin/common/AdminLoadable";
import AdminPageActions from "@/app/components/admin/common/AdminPageActions";
import AdminSubmitButton from "@/app/components/admin/common/AdminSubmitButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { ImageUploader } from "@/components/ui/image-uploader";
import { Textarea } from "@/components/ui/textarea";
import AdminItemContainer from "@/app/components/admin/common/AdminItemContainer";
import { toast } from "sonner";
import { useEffect, useState } from "react";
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

interface TeamForm {
  seo: { metaTitle: string; metaDescription: string; script: string };
  bannerSection: {
    isHidden: boolean;
    image: string;
    imageAlt: string;
    title: string;
  };
  firstSection: {
    isHidden: boolean;
    title: string;
    description: string;
  };
  secondSection: {
    isHidden: boolean;
    image: string;
    imageAlt: string;
    title: string;
    description: string;
    name: string;
    designation: string;
  };
  thirdSection: {
    isHidden: boolean;
    title: string;
    description: string;
    items: {
      image: string;
      imageAlt: string;
      name: string;
      designation: string;
    }[];
  };
  fifthSection: {
    isHidden: boolean;
    title: string;
    description: string;
    items: {
      image: string;
      imageAlt: string;
      name: string;
      designation: string;
    }[];
  };
  fourthSection: {
    isHidden: boolean;
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    button: { text: string; link: string };
  };
}

export default function TeamPage() {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    watch,
    getValues,
    formState: { isSubmitting },
  } = useForm<TeamForm>();

  const { isDirty, markClean, changes } = useUnsavedChanges(control, getValues);

  const {
    fields: thirdItems,
    append: appendThird,
    remove: removeThird,
    replace: replaceThird,
  } = useFieldArray({ control, name: "thirdSection.items" });

  const {
    fields: fifthItems,
    append: appendFifth,
    remove: removeFifth,
    replace: replaceFifth,
  } = useFieldArray({ control, name: "fifthSection.items" });

  const fetchData = async () => {
    try {
      const res = await fetch("/api/admin/team");
      if (res.ok) {
        const { data } = await res.json();
        setValue("seo", data.seo);
        setValue("bannerSection", data.bannerSection);
        setValue("firstSection", data.firstSection);
        setValue("secondSection", data.secondSection);
        setValue("thirdSection", data.thirdSection);
        setValue("fourthSection", data.fourthSection);
        setValue("fifthSection", {
          isHidden: data.fifthSection?.isHidden ?? false,
          title: data.fifthSection?.title ?? "",
          description: data.fifthSection?.description ?? "",
          items: data.fifthSection?.items || [],
        });

        replaceThird(data.thirdSection?.items || []);
        replaceFifth(data.fifthSection?.items || []);
      } else {
        const { message } = await res.json();
        toast.error(message);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const onSubmit = async (data: TeamForm) => {
    try {
      const res = await fetch("/api/admin/team", {
        method: "PATCH",
        body: JSON.stringify(data),
      });
      if (res.ok) {
        const { message } = await res.json();
        toast.success(message);
        markClean();
      } else {
        const { message } = await res.json();
        toast.error(message);
      }
    } catch (e) {
      console.error(e);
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
              <AdminField label="Title" full>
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
              setValue("secondSection.isHidden", !watch("secondSection.isHidden"))
            }
          >
            Second Section
          </Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title" full>
                <Input {...register("secondSection.title")} placeholder="Title" />
              </AdminField>
              <AdminField label="Description" full>
                <Controller
                  name="secondSection.description"
                  control={control}
                  render={({ field }) => (
                    <TinyEditor
                      setNewsContent={field.onChange}
                      newsContent={field.value}
                    />
                  )}
                />
              </AdminField>
            </AdminFieldGrid>
            <AdminSubsection title="Person">
              <AdminFieldGrid>
                <AdminField label="Name">
                  <Input {...register("secondSection.name")} placeholder="Name" />
                </AdminField>
                <AdminField label="Designation">
                  <Input
                    {...register("secondSection.designation")}
                    placeholder="Designation"
                  />
                </AdminField>
                <AdminField label="Image">
                  <Controller
                    name="secondSection.image"
                    control={control}
                    render={({ field }) => (
                      <ImageUploader value={field.value} onChange={field.onChange} fit="contain" />
                    )}
                  />
                </AdminField>
                <AdminField label="Alt Tag">
                  <Input
                    {...register("secondSection.imageAlt")}
                    placeholder="Alt Tag"
                  />
                </AdminField>
              </AdminFieldGrid>
            </AdminSubsection>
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
              <AdminField label="Description" full>
                <Textarea
                  {...register("thirdSection.description")}
                  placeholder="Description"
                />
              </AdminField>
            </AdminFieldGrid>
            <AdminRepeater
              title="Members"
              count={thirdItems.length}
              onAdd={() =>
                appendThird({
                  image: "",
                  imageAlt: "",
                  name: "",
                  designation: "",
                })
              }
              addLabel="Add member"
              cols={4}
            >
              {thirdItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Member"
                  onRemove={() => removeThird(index)}
                >
                  <AdminField label="Photo">
                    <Controller
                      name={`thirdSection.items.${index}.image`}
                      control={control}
                      render={({ field }) => (
                        <ImageUploader
                          value={field.value}
                          onChange={field.onChange}
                          fit="contain"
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
                  <AdminField label="Name">
                    <Input
                      {...register(`thirdSection.items.${index}.name`)}
                      placeholder="Name"
                    />
                  </AdminField>
                  <AdminField label="Designation">
                    <Input
                      {...register(`thirdSection.items.${index}.designation`)}
                      placeholder="Designation"
                    />
                  </AdminField>
                </AdminRepeaterItem>
              ))}
            </AdminRepeater>
          </AdminSectionBody>
        </AdminItemContainer>

        {/* Management Team */}
        <AdminItemContainer>
          <Label
            main
            isHidden={watch("fifthSection.isHidden")}
            onToggleHidden={() =>
              setValue("fifthSection.isHidden", !watch("fifthSection.isHidden"))
            }
          >
            Management Team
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
            <AdminRepeater
              title="Members"
              count={fifthItems.length}
              onAdd={() =>
                appendFifth({
                  image: "",
                  imageAlt: "",
                  name: "",
                  designation: "",
                })
              }
              addLabel="Add member"
              cols={4}
            >
              {fifthItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Member"
                  onRemove={() => removeFifth(index)}
                >
                  <AdminField label="Photo">
                    <Controller
                      name={`fifthSection.items.${index}.image`}
                      control={control}
                      render={({ field }) => (
                        <ImageUploader
                          value={field.value}
                          onChange={field.onChange}
                          fit="contain"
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
                  <AdminField label="Name">
                    <Input
                      {...register(`fifthSection.items.${index}.name`)}
                      placeholder="Name"
                    />
                  </AdminField>
                  <AdminField label="Designation">
                    <Input
                      {...register(`fifthSection.items.${index}.designation`)}
                      placeholder="Designation"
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
              setValue("fourthSection.isHidden", !watch("fourthSection.isHidden"))
            }
          >
            Fourth Section
          </Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title" full>
                <Input {...register("fourthSection.title")} placeholder="Title" />
              </AdminField>
              <AdminField label="Description" full>
                <Textarea
                  {...register("fourthSection.description")}
                  placeholder="Description"
                />
              </AdminField>
              <AdminField label="Image">
                <Controller
                  name="fourthSection.image"
                  control={control}
                  render={({ field }) => (
                    <ImageUploader value={field.value} onChange={field.onChange} />
                  )}
                />
              </AdminField>
              <AdminField label="Alt Tag">
                <Input {...register("fourthSection.imageAlt")} placeholder="Alt Tag" />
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
                    placeholder="Button Link"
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
