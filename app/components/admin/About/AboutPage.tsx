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
import { VideoUploader } from "@/components/ui/video-uploader";
import { Textarea } from "@/components/ui/textarea";
import AdminItemContainer from "@/app/components/admin/common/AdminItemContainer";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import TinyEditor from "../common/TinyMceEditor";

interface AboutForm {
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
    subTitle: string;
    description: string;
    items: { icon: string; iconAlt: string; value: string; label: string }[];
  };
  secondSection: {
    isHidden: boolean;
    video: string;
    videoAlt: string;
    poster: string;
    posterAlt: string;
  };
  thirdSection: {
    isHidden: boolean;
    sectionLabel: string;
    title: string;
    items: {
      icon: string;
      iconAlt: string;
      title: string;
      description: string;
    }[];
  };
  fourthSection: {
    isHidden: boolean;
    sectionLabel: string;
    title: string;
    items: {
      image: string;
      imageAlt: string;
      title: string;
      description: string;
    }[];
  };
  fifthSection: {
    isHidden: boolean;
    sectionLabel: string;
    title: string;
    description: string;
    items: {
      image: string;
      imageAlt: string;
      year: string;
      title: string;
      description: string;
    }[];
  };
  sixthSection: {
    isHidden: boolean;
    sectionLabel: string;
    title: string;
    items: {
      isHidden?: boolean;
      icon: string;
      iconAlt: string;
      title: string;
      description: string;
      button: { text: string; link: string };
    }[];
  };
  seventhSection: {
    isHidden: boolean;
    sectionLabel: string;
    title: string;
    items: {
      image: string;
      imageAlt: string;
      title: string;
      description: string;
    }[];
  };
  eighthSection: {
    isHidden: boolean;
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    button: { text: string; link: string };
  };
}

export default function AboutPage() {
  const { register, handleSubmit, setValue, control, watch, getValues, formState: { isSubmitting } } =
    useForm<AboutForm>();

  const { isDirty, markClean, changes } = useUnsavedChanges(control, getValues);

  const {
    fields: firstItems,
    append: appendFirst,
    remove: removeFirst,
    replace: replaceFirst,
  } = useFieldArray({ control, name: "firstSection.items" });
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
  const {
    fields: sixthItems,
    append: appendSixth,
    remove: removeSixth,
    replace: replaceSixth,
  } = useFieldArray({ control, name: "sixthSection.items" });
  const {
    fields: seventhItems,
    append: appendSeventh,
    remove: removeSeventh,
    replace: replaceSeventh,
  } = useFieldArray({ control, name: "seventhSection.items" });

  const fetchData = async () => {
    try {
      const res = await fetch("/api/admin/about");
      if (res.ok) {
        const { data } = await res.json();
        setValue("seo", data.seo);
        setValue("bannerSection", data.bannerSection);
        setValue("firstSection", data.firstSection);
        setValue("secondSection", data.secondSection);
        setValue("thirdSection.isHidden", data.thirdSection?.isHidden);
        setValue("thirdSection.sectionLabel", data.thirdSection?.sectionLabel);
        setValue("thirdSection.title", data.thirdSection?.title);
        setValue("fourthSection.isHidden", data.fourthSection?.isHidden);
        setValue(
          "fourthSection.sectionLabel",
          data.fourthSection?.sectionLabel,
        );
        setValue("fourthSection.title", data.fourthSection?.title);
        setValue("fifthSection.isHidden", data.fifthSection?.isHidden);
        setValue("fifthSection.sectionLabel", data.fifthSection?.sectionLabel);
        setValue("fifthSection.title", data.fifthSection?.title);
        setValue("fifthSection.description", data.fifthSection?.description);
        setValue("sixthSection.isHidden", data.sixthSection?.isHidden);
        setValue("sixthSection.sectionLabel", data.sixthSection?.sectionLabel);
        setValue("sixthSection.title", data.sixthSection?.title);
        setValue("seventhSection.isHidden", data.seventhSection?.isHidden);
        setValue(
          "seventhSection.sectionLabel",
          data.seventhSection?.sectionLabel,
        );
        setValue("seventhSection.title", data.seventhSection?.title);
        setValue("eighthSection", data.eighthSection);

        replaceFirst(data.firstSection?.items || []);
        replaceThird(data.thirdSection?.items || []);
        replaceFourth(data.fourthSection?.items || []);
        replaceFifth(data.fifthSection?.items || []);
        replaceSixth(data.sixthSection?.items || []);
        replaceSeventh(data.seventhSection?.items || []);
      } else {
        const { message } = await res.json();
        toast.error(message);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const onSubmit = async (data: AboutForm) => {
    try {
      const res = await fetch("/api/admin/about", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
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
              <AdminField label="Sub Title" full>
                <Input
                  {...register("firstSection.subTitle")}
                  placeholder="Sub Title"
                />
              </AdminField>
              <AdminField label="Description" full>
                <Controller
                  name="firstSection.description"
                  control={control}
                  render={({ field }) => (
                    <TinyEditor
                      setNewsContent={field.onChange}
                      newsContent={field.value}
                      onReady={() => {
                        // re-baseline once the editor has normalised the loaded HTML
                        if (!isDirty) markClean();
                      }}
                    />
                  )}
                />
              </AdminField>
            </AdminFieldGrid>
            <AdminRepeater
              title="Stats"
              count={firstItems.length}
              onAdd={() =>
                appendFirst({ icon: "", iconAlt: "", value: "", label: "" })
              }
              addLabel="Add stat"
              cols={2}
            >
              {firstItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Stat"
                  onRemove={() => removeFirst(index)}
                >
                  <AdminFieldGrid>
                    <AdminField label="Icon">
                      <Controller
                        name={`firstSection.items.${index}.icon`}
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
                        {...register(`firstSection.items.${index}.iconAlt`)}
                        placeholder="Icon Alt"
                      />
                    </AdminField>
                    <AdminField label="Value">
                      <Input
                        {...register(`firstSection.items.${index}.value`)}
                        placeholder="Value"
                      />
                    </AdminField>
                    <AdminField label="Label">
                      <Input
                        {...register(`firstSection.items.${index}.label`)}
                        placeholder="Label"
                      />
                    </AdminField>
                  </AdminFieldGrid>
                </AdminRepeaterItem>
              ))}
            </AdminRepeater>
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
              <AdminField label="Video">
                <Controller
                  name="secondSection.video"
                  control={control}
                  render={({ field }) => (
                    <VideoUploader
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </AdminField>
              <AdminField label="Video Alt">
                <Input
                  {...register("secondSection.videoAlt")}
                  placeholder="Video Alt"
                />
              </AdminField>
            </AdminFieldGrid>
            <AdminSubsection title="Poster">
              <AdminFieldGrid>
                <AdminField label="Poster">
                  <Controller
                    name="secondSection.poster"
                    control={control}
                    render={({ field }) => (
                      <ImageUploader
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </AdminField>
                <AdminField label="Poster Alt">
                  <Input
                    {...register("secondSection.posterAlt")}
                    placeholder="Poster Alt"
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
              title="Cards"
              count={thirdItems.length}
              onAdd={() =>
                appendThird({
                  icon: "",
                  iconAlt: "",
                  title: "",
                  description: "",
                })
              }
              addLabel="Add card"
              cols={3}
            >
              {thirdItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Card"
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
                  <AdminField label="Description">
                    <Textarea
                      {...register(`thirdSection.items.${index}.description`)}
                      placeholder="Description"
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
              title="Cards"
              count={fourthItems.length}
              onAdd={() =>
                appendFourth({
                  image: "",
                  imageAlt: "",
                  title: "",
                  description: "",
                })
              }
              addLabel="Add card"
              cols={3}
            >
              {fourthItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Card"
                  onRemove={() => removeFourth(index)}
                >
                  <AdminField label="Image">
                    <Controller
                      name={`fourthSection.items.${index}.image`}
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
                      {...register(`fourthSection.items.${index}.imageAlt`)}
                      placeholder="Image Alt"
                    />
                  </AdminField>
                  <AdminField label="Title">
                    <Input
                      {...register(`fourthSection.items.${index}.title`)}
                      placeholder="Title"
                    />
                  </AdminField>
                  <AdminField label="Description">
                    <Textarea
                      {...register(
                        `fourthSection.items.${index}.description`,
                      )}
                      placeholder="Description"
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
              title="Milestones"
              count={fifthItems.length}
              onAdd={() =>
                appendFifth({
                  image: "",
                  imageAlt: "",
                  year: "",
                  title: "",
                  description: "",
                })
              }
              addLabel="Add milestone"
              cols={3}
            >
              {fifthItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Milestone"
                  onRemove={() => removeFifth(index)}
                >
                  <AdminField label="Year">
                    <Input
                      {...register(`fifthSection.items.${index}.year`)}
                      placeholder="Year"
                    />
                  </AdminField>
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
                  <AdminField label="Title">
                    <Input
                      {...register(`fifthSection.items.${index}.title`)}
                      placeholder="Title"
                    />
                  </AdminField>
                  <AdminField label="Description">
                    <Textarea
                      {...register(`fifthSection.items.${index}.description`)}
                      placeholder="Description"
                    />
                  </AdminField>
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
              <AdminField label="Section Label">
                <Input
                  {...register("sixthSection.sectionLabel")}
                  placeholder="Section Label"
                />
              </AdminField>
              <AdminField label="Title">
                <Input {...register("sixthSection.title")} placeholder="Title" />
              </AdminField>
            </AdminFieldGrid>
            <AdminRepeater
              title="Cards"
              count={sixthItems.length}
              onAdd={() =>
                appendSixth({
                  isHidden: false,
                  icon: "",
                  iconAlt: "",
                  title: "",
                  description: "",
                  button: { text: "", link: "" },
                })
              }
              addLabel="Add card"
              cols={3}
            >
              {sixthItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Card"
                  isHidden={watch(`sixthSection.items.${index}.isHidden`)}
                  onToggleHidden={() =>
                    setValue(
                      `sixthSection.items.${index}.isHidden`,
                      !watch(`sixthSection.items.${index}.isHidden`),
                    )
                  }
                  onRemove={() => removeSixth(index)}
                >
                  <AdminField label="Icon">
                    <Controller
                      name={`sixthSection.items.${index}.icon`}
                      control={control}
                      render={({ field }) => (
                        <ImageUploader isLogo
                          value={field.value}
                          onChange={field.onChange}
                        />
                      )}
                    />
                  </AdminField>
                  <AdminField label="Icon Alt">
                    <Input
                      {...register(`sixthSection.items.${index}.iconAlt`)}
                      placeholder="Icon Alt"
                    />
                  </AdminField>
                  <AdminField label="Title">
                    <Input
                      {...register(`sixthSection.items.${index}.title`)}
                      placeholder="Title"
                    />
                  </AdminField>
                  <AdminField label="Description">
                    <Textarea
                      {...register(`sixthSection.items.${index}.description`)}
                      placeholder="Description"
                    />
                  </AdminField>
                  <AdminField label="Button Text">
                    <Input
                      {...register(`sixthSection.items.${index}.button.text`)}
                      placeholder="Button Text"
                    />
                  </AdminField>
                  <AdminField label="Button Link">
                    <Input
                      {...register(`sixthSection.items.${index}.button.link`)}
                      placeholder="Button Link"
                    />
                  </AdminField>
                </AdminRepeaterItem>
              ))}
            </AdminRepeater>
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
              <AdminField label="Section Label">
                <Input
                  {...register("seventhSection.sectionLabel")}
                  placeholder="Section Label"
                />
              </AdminField>
              <AdminField label="Title">
                <Input {...register("seventhSection.title")} placeholder="Title" />
              </AdminField>
            </AdminFieldGrid>
            <AdminRepeater
              title="Cards"
              count={seventhItems.length}
              onAdd={() =>
                appendSeventh({
                  image: "",
                  imageAlt: "",
                  title: "",
                  description: "",
                })
              }
              addLabel="Add card"
              cols={3}
            >
              {seventhItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Card"
                  onRemove={() => removeSeventh(index)}
                >
                  <AdminField label="Image">
                    <Controller
                      name={`seventhSection.items.${index}.image`}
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
                      {...register(`seventhSection.items.${index}.imageAlt`)}
                      placeholder="Image Alt"
                    />
                  </AdminField>
                  <AdminField label="Title">
                    <Input
                      {...register(`seventhSection.items.${index}.title`)}
                      placeholder="Title"
                    />
                  </AdminField>
                  <AdminField label="Description">
                    <Textarea
                      {...register(
                        `seventhSection.items.${index}.description`,
                      )}
                      placeholder="Description"
                    />
                  </AdminField>
                </AdminRepeaterItem>
              ))}
            </AdminRepeater>
          </AdminSectionBody>
        </AdminItemContainer>

        {/* Eighth Section */}
        <AdminItemContainer>
          <Label
            main
            isHidden={watch("eighthSection.isHidden")}
            onToggleHidden={() =>
              setValue(
                "eighthSection.isHidden",
                !watch("eighthSection.isHidden"),
              )
            }
          >
            Eighth Section
          </Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title" full>
                <Input {...register("eighthSection.title")} placeholder="Title" />
              </AdminField>
              <AdminField label="Description" full>
                <Textarea
                  {...register("eighthSection.description")}
                  placeholder="Description"
                />
              </AdminField>
            </AdminFieldGrid>
            <AdminSubsection title="Button">
              <AdminFieldGrid>
                <AdminField label="Button Text">
                  <Input
                    {...register("eighthSection.button.text")}
                    placeholder="Button Text"
                  />
                </AdminField>
                <AdminField label="Button Link">
                  <Input
                    {...register("eighthSection.button.link")}
                    placeholder="Button Link"
                  />
                </AdminField>
              </AdminFieldGrid>
            </AdminSubsection>
            <AdminSubsection title="Image">
              <AdminFieldGrid>
                <AdminField label="Image">
                  <Controller
                    name={`eighthSection.image`}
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
                    {...register(`eighthSection.imageAlt`)}
                    placeholder="Image Alt"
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
