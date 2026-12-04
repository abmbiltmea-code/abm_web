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
import TinyEditor from "../common/TinyMceEditor";
import Link from "next/link";
import AdminChoiceGrid from "../common/AdminChoiceGrid";
import { ArrowUpRight, Image as ImageIcon, PencilLine, Star } from "lucide-react";

interface Entry {
  _id: string;
  title: string;
}

interface FeaturedProject {
  _id: string;
  title: string;
  thumbImage: string;
}

interface HomeForm {
  seo: { metaTitle: string; metaDescription: string; script: string };
  firstSection: {
    isHidden: boolean;
    items: {
      image: string;
      imageAlt: string;
      title: string;
      subTitle: string;
      subDescription: string;
    }[];
  };
  secondSection: {
    isHidden: boolean;
    sectionLabel: string;
    title: string;
    description: string;
    icon: string;
    iconAlt: string;
    items: { value: string; label: string }[];
  };
  thirdSection: {
    isHidden: boolean;
    sectionLabel: string;
    title: string;
    description: string;
    divisionIds: string[];
  };
  fourthSection: {
    isHidden: boolean;
    sectionLabel: string;
    title: string;
    description: string;
    sectorIds: string[];
  };
  fifthSection: {
    isHidden: boolean;
    title: string;
    description: string;
    items: { icon: string; iconAlt: string; title: string }[];
  };
  sixthSection: {
    isHidden: boolean;
    sectionLabel: string;
    title: string;
    description: string;
    button: { text: string; link: string };
  };
  seventhSection: {
    isHidden: boolean;
    sectionLabel: string;
    title: string;
    description: string;
    items: { image: string; imageAlt: string }[];
  };
  eighthSection: {
    isHidden: boolean;
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    mobileImage: string;
    mobileImageAlt: string;
    items: {
      icon: string;
      iconAlt: string;
      title: string;
      description: string;
      href: string;
    }[];
  };
}

export default function HomeDetail() {
  const { register, handleSubmit, setValue, control, watch, getValues, formState: { isSubmitting } } =
    useForm<HomeForm>({
      defaultValues: {
        thirdSection: { divisionIds: [] },
        fourthSection: { sectorIds: [] },
      },
    });

  const { isDirty, markClean, changes } = useUnsavedChanges(control, getValues);

  const {
    fields: firstItems,
    append: appendFirst,
    remove: removeFirst,
    replace: replaceFirst,
  } = useFieldArray({ control, name: "firstSection.items" });

  const {
    fields: secondItems,
    append: appendSecond,
    remove: removeSecond,
    replace: replaceSecond,
  } = useFieldArray({ control, name: "secondSection.items" });

  const {
    fields: fifthItems,
    append: appendFifth,
    remove: removeFifth,
    replace: replaceFifth,
  } = useFieldArray({ control, name: "fifthSection.items" });

  const {
    fields: seventhItems,
    append: appendSeventh,
    remove: removeSeventh,
    replace: replaceSeventh,
  } = useFieldArray({ control, name: "seventhSection.items" });

  const {
    fields: eighthItems,
    append: appendEighth,
    remove: removeEighth,
    replace: replaceEighth,
  } = useFieldArray({ control, name: "eighthSection.items" });

  const [divisions, setDivisions] = useState<Entry[]>([]);
  const [sectors, setSectors] = useState<Entry[]>([]);
  const [featuredProjects, setFeaturedProjects] = useState<FeaturedProject[]>(
    [],
  );

  const fetchLookups = async () => {
    try {
      const [divisionsRes, sectorsRes] = await Promise.all([
        fetch("/api/admin/divisions"),
        fetch("/api/admin/sector"),
      ]);

      if (divisionsRes.ok) {
        const { data } = await divisionsRes.json();
        setDivisions(
          (data || []).map((d: { _id: string; name: string }) => ({
            _id: d._id,
            title: d.name,
          })),
        );
      }

      if (sectorsRes.ok) {
        const { data } = await sectorsRes.json();
        setSectors(
          (data.secondSection?.sectors || [])
            .filter(
              (s: { isHidden?: boolean; projectsOnly?: boolean }) =>
                !s.isHidden && !s.projectsOnly,
            )
            .map((s: { _id: string; title: string }) => ({
              _id: s._id,
              title: s.title,
            })),
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchData = async () => {
    try {
      const res = await fetch("/api/admin/home");
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType?.includes("application/json")) {
        toast.error("Failed to load home data");
        return;
      }

      const { data } = await res.json();
      setValue("seo", data.seo);
      setValue("firstSection.isHidden", data.firstSection?.isHidden);
      setValue("secondSection.isHidden", data.secondSection?.isHidden);
      setValue("secondSection.sectionLabel", data.secondSection?.sectionLabel);
      setValue("secondSection.title", data.secondSection?.title);
      setValue("secondSection.description", data.secondSection?.description);
      setValue("secondSection.icon", data.secondSection?.icon);
      setValue("secondSection.iconAlt", data.secondSection?.iconAlt);

      setValue("thirdSection.isHidden", data.thirdSection?.isHidden);
      setValue("thirdSection.sectionLabel", data.thirdSection?.sectionLabel);
      setValue("thirdSection.title", data.thirdSection?.title);
      setValue("thirdSection.description", data.thirdSection?.description);
      setValue(
        "thirdSection.divisionIds",
        (data.thirdSection?.divisionIds || []).map(
          (d: { _id: string } | string) => (typeof d === "string" ? d : d._id),
        ),
      );

      setValue("fourthSection.isHidden", data.fourthSection?.isHidden);
      setValue("fourthSection.sectionLabel", data.fourthSection?.sectionLabel);
      setValue("fourthSection.title", data.fourthSection?.title);
      setValue("fourthSection.description", data.fourthSection?.description);
      setValue("fourthSection.sectorIds", data.fourthSection?.sectorIds || []);

      setValue("fifthSection.isHidden", data.fifthSection?.isHidden);
      setValue("fifthSection.title", data.fifthSection?.title);
      setValue("fifthSection.description", data.fifthSection?.description);

      setValue("sixthSection", data.sixthSection);

      setValue("seventhSection.isHidden", data.seventhSection?.isHidden);
      setValue(
        "seventhSection.sectionLabel",
        data.seventhSection?.sectionLabel,
      );
      setValue("seventhSection.title", data.seventhSection?.title);
      setValue("seventhSection.description", data.seventhSection?.description);

      setValue("eighthSection.isHidden", data.eighthSection?.isHidden);
      setValue("eighthSection.title", data.eighthSection?.title);
      setValue("eighthSection.description", data.eighthSection?.description);
      setValue("eighthSection.image", data.eighthSection?.image);
      setValue("eighthSection.imageAlt", data.eighthSection?.imageAlt);
      setValue("eighthSection.mobileImage", data.eighthSection?.mobileImage);
      setValue(
        "eighthSection.mobileImageAlt",
        data.eighthSection?.mobileImageAlt,
      );

      replaceFirst(data.firstSection?.items || []);
      replaceSecond(data.secondSection?.items || []);
      replaceFifth(data.fifthSection?.items || []);
      replaceSeventh(data.seventhSection?.items || []);
      replaceEighth(data.eighthSection?.items || []);

      setFeaturedProjects(data.sixthSection?.featuredProjects || []);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load home data");
    }
  };

  const onSubmit = async (data: HomeForm) => {
    try {
      const res = await fetch("/api/admin/home", {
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
    Promise.all([fetchLookups(), fetchData()]).finally(() => {
      setIsPageLoading(false);
      markClean();
    });
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <AdminLoadable loading={isPageLoading}>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
        {/* First Section — Hero Slides */}
        <AdminItemContainer>
          <Label
            main
            isHidden={watch("firstSection.isHidden")}
            onToggleHidden={() =>
              setValue("firstSection.isHidden", !watch("firstSection.isHidden"))
            }
          >
            First Section — Hero Slides
          </Label>
          <AdminSectionBody>
            <AdminRepeater
              title="Slides"
              count={firstItems.length}
              onAdd={() =>
                appendFirst({
                  image: "",
                  imageAlt: "",
                  title: "",
                  subTitle: "",
                  subDescription: "",
                })
              }
              addLabel="Add slide"
              cols={2}
            >
              {firstItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Slide"
                  onRemove={() => removeFirst(index)}
                >
                  <AdminFieldGrid>
                    <AdminField label="Image">
                      <Controller
                        name={`firstSection.items.${index}.image`}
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
                        {...register(`firstSection.items.${index}.imageAlt`)}
                        placeholder="Image Alt"
                      />
                    </AdminField>
                    <AdminField label="Title">
                      <Input
                        {...register(`firstSection.items.${index}.title`)}
                        placeholder="Title"
                      />
                    </AdminField>
                    <AdminField label="Sub Title">
                      <Input
                        {...register(`firstSection.items.${index}.subTitle`)}
                        placeholder="Sub Title"
                      />
                    </AdminField>
                    <AdminField label="Sub Description" full>
                      <Textarea
                        {...register(
                          `firstSection.items.${index}.subDescription`,
                        )}
                        placeholder="Sub Description"
                      />
                    </AdminField>
                  </AdminFieldGrid>
                </AdminRepeaterItem>
              ))}
            </AdminRepeater>
          </AdminSectionBody>
        </AdminItemContainer>

        {/* Second Section — Stats */}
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
            Second Section — Stats
          </Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Section Label">
                <Input
                  {...register("secondSection.sectionLabel")}
                  placeholder="Section Label"
                />
              </AdminField>
              <AdminField label="Title">
                <Input
                  {...register("secondSection.title")}
                  placeholder="Title"
                />
              </AdminField>
              <AdminField label="Description" full>
                <Controller
                  name="secondSection.description"
                  control={control}
                  render={({ field }) => (
                    <TinyEditor
                      newsContent={field.value}
                      setNewsContent={field.onChange}
                      onReady={() => {
                        // re-baseline once the editor has normalised the loaded HTML
                        if (!isDirty) markClean();
                      }}
                    />
                  )}
                />
              </AdminField>
            </AdminFieldGrid>
            <AdminSubsection title="Icon">
              <AdminFieldGrid>
                <AdminField label="Icon">
                  <Controller
                    name="secondSection.icon"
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
                    {...register("secondSection.iconAlt")}
                    placeholder="Icon Alt"
                  />
                </AdminField>
              </AdminFieldGrid>
            </AdminSubsection>
            <AdminRepeater
              title="Stats"
              count={secondItems.length}
              onAdd={() => appendSecond({ value: "", label: "" })}
              addLabel="Add stat"
              cols={4}
            >
              {secondItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Stat"
                  onRemove={() => removeSecond(index)}
                >
                  <AdminField label="Value">
                    <Input
                      {...register(`secondSection.items.${index}.value`)}
                      placeholder="e.g. 25+"
                    />
                  </AdminField>
                  <AdminField label="Label">
                    <Input
                      {...register(`secondSection.items.${index}.label`)}
                      placeholder="e.g. Years of Experience"
                    />
                  </AdminField>
                </AdminRepeaterItem>
              ))}
            </AdminRepeater>
          </AdminSectionBody>
        </AdminItemContainer>

        {/* Third Section — Divisions */}
        <AdminItemContainer>
          <Label
            main
            isHidden={watch("thirdSection.isHidden")}
            onToggleHidden={() =>
              setValue("thirdSection.isHidden", !watch("thirdSection.isHidden"))
            }
          >
            Third Section — Divisions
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
              <AdminField label="Description" full>
                <Textarea
                  {...register("thirdSection.description")}
                  placeholder="Description"
                />
              </AdminField>
            </AdminFieldGrid>
            <AdminSubsection
              title="Select Divisions"
              description="Click to add or remove. Numbers show the order on the home page."
            >
              <AdminChoiceGrid
                options={divisions.map((item) => ({ id: item._id, label: item.title }))}
                selected={watch("thirdSection.divisionIds") || []}
                onChange={(ids) => setValue("thirdSection.divisionIds", ids, { shouldDirty: true })}
                ordered
                emptyText="No divisions found."
              />
            </AdminSubsection>
          </AdminSectionBody>
        </AdminItemContainer>

        {/* Fourth Section — Sectors */}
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
            Fourth Section — Sectors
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
              <AdminField label="Description" full>
                <Textarea
                  {...register("fourthSection.description")}
                  placeholder="Description"
                />
              </AdminField>
            </AdminFieldGrid>
            <AdminSubsection
              title="Select Sectors"
              description="Click to add or remove. They appear in the Sectors list order."
            >
              <AdminChoiceGrid
                options={sectors.map((item) => ({ id: item._id, label: item.title }))}
                selected={watch("fourthSection.sectorIds") || []}
                onChange={(ids) => setValue("fourthSection.sectorIds", ids, { shouldDirty: true })}
                emptyText="No sectors found."
              />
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
            <AdminRepeater
              title="Items"
              count={fifthItems.length}
              onAdd={() =>
                appendFifth({ icon: "", iconAlt: "", title: "" })
              }
              addLabel="Add item"
              cols={4}
            >
              {fifthItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Item"
                  onRemove={() => removeFifth(index)}
                >
                  <AdminField label="Icon">
                    <Controller
                      name={`fifthSection.items.${index}.icon`}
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
                      {...register(`fifthSection.items.${index}.iconAlt`)}
                      placeholder="Icon Alt"
                    />
                  </AdminField>
                  <AdminField label="Title">
                    <Input
                      {...register(`fifthSection.items.${index}.title`)}
                      placeholder="Title"
                    />
                  </AdminField>
                </AdminRepeaterItem>
              ))}
            </AdminRepeater>
          </AdminSectionBody>
        </AdminItemContainer>

        {/* Sixth Section — Featured Projects (read-only preview) */}
        <AdminItemContainer>
          <Label
            main
            isHidden={watch("sixthSection.isHidden")}
            onToggleHidden={() =>
              setValue("sixthSection.isHidden", !watch("sixthSection.isHidden"))
            }
          >
            Sixth Section — Featured Projects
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
              <AdminField label="Description" full>
                <Textarea
                  {...register("sixthSection.description")}
                  placeholder="Description"
                />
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
            <AdminSubsection
              title={
                <span className="flex items-center gap-2">
                  Currently Featured
                  <span className="rounded-full bg-black/[0.06] px-2 py-0.5 font-sans text-[11px] font-medium tracking-normal text-secondary/60">
                    {featuredProjects.length}
                  </span>
                </span>
              }
              description="Projects switched to Featured in Projects → Project List appear here, in list order"
              actions={
                <Link
                  href="/4bm-4dm1n/projects"
                  className="flex h-8 items-center gap-1.5 rounded-full border border-black/[0.14] bg-white px-3 text-[12.5px] font-medium text-secondary transition-colors hover:border-secondary hover:bg-secondary hover:text-white"
                >
                  Manage projects
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              }
            >
              {featuredProjects.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-black/15 bg-[#FAFAF9] px-6 py-10 text-center">
                  <Star className="h-5 w-5 text-secondary/30" />
                  <p className="text-[13.5px] font-medium text-secondary/70">
                    No featured projects yet
                  </p>
                  <p className="max-w-[44ch] text-[12.5px] text-secondary/50">
                    Open a project and switch on &ldquo;Show on Home page&rdquo; to feature it here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-8">
                  {featuredProjects.map((project, index) => (
                    <Link
                      key={project._id}
                      href={`/4bm-4dm1n/projects/items/${project._id}`}
                      title="Edit project"
                      className="group flex flex-col overflow-hidden rounded-xl border border-black/[0.08] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-black/15 hover:shadow-[0_14px_30px_-18px_rgba(0,0,0,0.35)]"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-[#F4F4F2]">
                        {project.thumbImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={project.thumbImage}
                            alt=""
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-secondary/25">
                            <ImageIcon className="h-7 w-7" />
                          </div>
                        )}
                        <span className="absolute left-2 top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-black/60 px-1 text-[10.5px] font-semibold text-white backdrop-blur-sm">
                          {index + 1}
                        </span>
                        <span
                          title="Featured"
                          className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white"
                        >
                          <Star className="h-3 w-3" fill="currentColor" />
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-1.5 px-2.5 py-2">
                        <span className="line-clamp-2 text-[12px] font-medium leading-snug text-secondary">
                          {project.title}
                        </span>
                        <PencilLine className="mt-0.5 h-3.5 w-3.5 shrink-0 text-secondary/30 transition-colors group-hover:text-primary" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </AdminSubsection>
          </AdminSectionBody>
        </AdminItemContainer>

        {/* Seventh Section — Logo Strip */}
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
              <AdminField label="Description" full>
                <Textarea
                  {...register("seventhSection.description")}
                  placeholder="Description"
                />
              </AdminField>
            </AdminFieldGrid>
            <AdminRepeater
              title="Logos"
              count={seventhItems.length}
              onAdd={() => appendSeventh({ image: "", imageAlt: "" })}
              addLabel="Add logo"
              cols={4}
            >
              {seventhItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Logo"
                  onRemove={() => removeSeventh(index)}
                >
                  <AdminField label="Image">
                    <Controller
                      name={`seventhSection.items.${index}.image`}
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
                      {...register(`seventhSection.items.${index}.imageAlt`)}
                      placeholder="Image Alt"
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
            <AdminSubsection title="Images">
              <AdminFieldGrid>
                <AdminField label="Image">
                  <Controller
                    name="eighthSection.image"
                    control={control}
                    render={({ field }) => (
                      <ImageUploader value={field.value} onChange={field.onChange} />
                    )}
                  />
                </AdminField>
                <AdminField label="Mobile Image">
                  <Controller
                    name="eighthSection.mobileImage"
                    control={control}
                    render={({ field }) => (
                      <ImageUploader value={field.value} onChange={field.onChange} />
                    )}
                  />
                </AdminField>
                <AdminField label="Image Alt">
                  <Input
                    {...register("eighthSection.imageAlt")}
                    placeholder="Image Alt"
                  />
                </AdminField>
                <AdminField label="Mobile Image Alt">
                  <Input
                    {...register("eighthSection.mobileImageAlt")}
                    placeholder="Mobile Image Alt"
                  />
                </AdminField>
              </AdminFieldGrid>
            </AdminSubsection>
            <AdminRepeater
              title="Items"
              count={eighthItems.length}
              onAdd={() =>
                appendEighth({
                  icon: "",
                  iconAlt: "",
                  title: "",
                  description: "",
                  href: "",
                })
              }
              addLabel="Add item"
              cols={3}
            >
              {eighthItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Item"
                  onRemove={() => removeEighth(index)}
                >
                  <AdminField label="Icon">
                    <Controller
                      name={`eighthSection.items.${index}.icon`}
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
                      {...register(`eighthSection.items.${index}.iconAlt`)}
                      placeholder="Icon Alt"
                    />
                  </AdminField>
                  <AdminField label="Title">
                    <Input
                      {...register(`eighthSection.items.${index}.title`)}
                      placeholder="Title"
                    />
                  </AdminField>
                  <AdminField label="Description">
                    <Textarea
                      {...register(`eighthSection.items.${index}.description`)}
                      placeholder="Description"
                    />
                  </AdminField>
                  <AdminField label="Href">
                    <Input
                      {...register(`eighthSection.items.${index}.href`)}
                      placeholder="Href"
                    />
                  </AdminField>
                </AdminRepeaterItem>
              ))}
            </AdminRepeater>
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
