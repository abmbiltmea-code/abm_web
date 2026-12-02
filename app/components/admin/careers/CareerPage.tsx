"use client";


import AdminLoadable from "@/app/components/admin/common/AdminLoadable";
import AdminPageActions from "@/app/components/admin/common/AdminPageActions";
import AdminSubmitButton from "@/app/components/admin/common/AdminSubmitButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";
import AdminTabs from "@/app/components/admin/common/AdminTabs";
import AdminItemContainer from "@/app/components/admin/common/AdminItemContainer";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RiAddLine, RiDeleteBinLine, RiEyeLine, RiEyeOffLine } from "react-icons/ri";

interface Job {
  _id: string;
  isHidden: boolean;
  title: string;
  category: string;
  slug: string;
  specs: {
    location: string;
    experience: string;
    type: string;
  };
}

interface CareersForm {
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
    title: string;
    items: {
      title: string;
      description: string;
      image: string;
      imageAlt: string;
    }[];
  };
  thirdSection: {
    isHidden: boolean;
    title: string;
    subTitle: string;
    description: string;
    mail: string;
  };
}

type CareersTab = "list" | "page";

export default function CareersPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setValue,
    control,
    watch,
    getValues,
    formState: { isSubmitting },
  } = useForm<CareersForm>();
  // the jobs list lives outside this form and saves through its own endpoints
  const { isDirty, markClean, changes } = useUnsavedChanges(control, getValues);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [activeTab, setActiveTab] = useState<CareersTab>("page");

  const {
    fields: secondItems,
    append: appendSecond,
    remove: removeSecond,
    replace: replaceSecond,
  } = useFieldArray({ control, name: "secondSection.items" });

  const fetchData = async () => {
    try {
      const res = await fetch("/api/admin/careers");
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType?.includes("application/json")) {
        toast.error("Failed to load careers data");
        return;
      }

      const { data } = await res.json();
      setValue("seo", data.seo);
      setValue("bannerSection", data.bannerSection);
      setValue("firstSection", data.firstSection);
      setValue("secondSection.isHidden", data.secondSection?.isHidden);
      setValue("secondSection.title", data.secondSection?.title);
      setValue("thirdSection.isHidden", data.thirdSection?.isHidden);
      setValue("thirdSection.title", data.thirdSection?.title);
      setValue("thirdSection.subTitle", data.thirdSection?.subTitle);
      setValue("thirdSection.description", data.thirdSection?.description);
      setValue("thirdSection.mail", data.thirdSection?.mail);

      replaceSecond(data.secondSection?.items || []);
      setJobs(data.thirdSection?.jobs || []);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load careers data");
    }
  };

  const onSubmit = async (data: CareersForm) => {
    try {
      const res = await fetch("/api/admin/careers", {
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
      toast.error("Something went wrong");
    }
  };

  const deleteJob = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/admin/careers/jobs/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setJobs((prev) => prev.filter((j) => j._id !== id));
        toast.success("Job deleted");
      } else {
        const { message } = await res.json();
        toast.error(message);
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const toggleJobHidden = async (e: React.MouseEvent, job: Job) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/admin/careers/jobs/${job._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isHidden: !job.isHidden }),
      });
      if (res.ok) {
        setJobs((prev) =>
          prev.map((j) =>
            j._id === job._id ? { ...j, isHidden: !j.isHidden } : j,
          ),
        );
      } else {
        const { message } = await res.json();
        toast.error(message);
      }
    } catch {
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
      <AdminTabs
        tabs={[
          { key: "page", label: "Page", dirty: isDirty },
          { key: "list", label: "Jobs List", count: jobs.length },
        ]}
        active={activeTab}
        onChange={setActiveTab}
      />

      <AdminLoadable loading={isPageLoading}>
      <form
        className={`flex-col gap-5 ${activeTab === "page" ? "flex" : "hidden"}`}
        onSubmit={handleSubmit(onSubmit)}
      >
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
            <AdminFieldGrid>
              <AdminField label="Title" full>
                <Input {...register("secondSection.title")} placeholder="Title" />
              </AdminField>
            </AdminFieldGrid>
            <AdminRepeater
              title="Items"
              count={secondItems.length}
              onAdd={() =>
                appendSecond({
                  title: "",
                  description: "",
                  image: "",
                  imageAlt: "",
                })
              }
              addLabel="Add Item"
              cols={2}
            >
              {secondItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Item"
                  onRemove={() => removeSecond(index)}
                >
                  <AdminFieldGrid>
                    <AdminField label="Image">
                      <Controller
                        name={`secondSection.items.${index}.image`}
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
                        {...register(`secondSection.items.${index}.imageAlt`)}
                        placeholder="Image Alt"
                      />
                    </AdminField>
                    <AdminField label="Title" full>
                      <Input
                        {...register(`secondSection.items.${index}.title`)}
                        placeholder="Title"
                      />
                    </AdminField>
                    <AdminField label="Description" full>
                      <Textarea
                        {...register(
                          `secondSection.items.${index}.description`,
                        )}
                        placeholder="Description"
                      />
                    </AdminField>
                  </AdminFieldGrid>
                </AdminRepeaterItem>
              ))}
            </AdminRepeater>
          </AdminSectionBody>
        </AdminItemContainer>

        {/* Third Section — settings only, jobs handled in the Jobs List tab */}
        <AdminItemContainer>
          <Label
            main
            isHidden={watch("thirdSection.isHidden")}
            onToggleHidden={() =>
              setValue("thirdSection.isHidden", !watch("thirdSection.isHidden"))
            }
          >
            Third Section — Open Positions
          </Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title">
                <Input {...register("thirdSection.title")} placeholder="Title" />
              </AdminField>
              <AdminField label="Sub Title">
                <Input
                  {...register("thirdSection.subTitle")}
                  placeholder="Sub Title"
                />
              </AdminField>
              <AdminField label="Description" full>
                <Textarea
                  {...register("thirdSection.description")}
                  placeholder="Description"
                />
              </AdminField>
              <AdminField label="Contact Mail">
                <Input
                  {...register("thirdSection.mail")}
                  placeholder="info@example.com"
                />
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

      {/* Jobs list — separate from page form, saved through its own endpoints */}
      <section
        className={`flex-col overflow-hidden rounded-2xl border border-black/[0.08] bg-white ${
          activeTab === "list" ? "flex" : "hidden"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.07] px-6 py-4">
          <div className="flex items-center gap-2">
            <h2 className="font-tasa text-[16px] font-semibold text-secondary">
              Jobs
            </h2>
            <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[11px] font-semibold text-secondary/60">
              {jobs.length}
            </span>
          </div>
          <Button
            type="button"
            addItem
            data-unsaved-guard
            onClick={() => router.push("/4bm-4dm1n/careers/jobs/new")}
          >
            <RiAddLine size={16} />
            Add Job
          </Button>
        </div>
        <div className="flex flex-col gap-2 p-6">
          {jobs.length === 0 && (
            <p className="rounded-xl border border-dashed border-black/10 bg-[#FAFAF9] px-4 py-8 text-center text-[13px] text-secondary/45">
              No jobs added yet.
            </p>
          )}
          {jobs.map((job) => (
            <div
              key={job._id}
              className="group flex items-center justify-between gap-4 rounded-xl border border-black/[0.08] bg-white pr-4 transition-all hover:border-primary/30 hover:bg-primary/[0.02] hover:shadow-[0_8px_20px_-14px_rgba(0,0,0,0.3)]"
            >
              {/* only this part opens the editor, so the action buttons are not caught by the leave guard */}
              <div
                data-unsaved-guard
                className="flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5 py-3 pl-4"
                onClick={() => router.push(`/4bm-4dm1n/careers/jobs/${job._id}`)}
              >
                <span className="flex items-center gap-2 truncate text-[14px] font-medium text-secondary">
                  {job.title || "Untitled Position"}
                  {job.isHidden && (
                    <span className="rounded-md bg-black/[0.05] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-secondary/55">
                      Hidden
                    </span>
                  )}
                </span>
                <span className="truncate text-[12px] text-secondary/50">
                  {[job.category, job.specs?.location, job.specs?.type]
                    .filter(Boolean)
                    .join(" • ")}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => toggleJobHidden(e, job)}
                  title={job.isHidden ? "Show on website" : "Hide from website"}
                  aria-label={job.isHidden ? "Show on website" : "Hide from website"}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white ring-1 ring-black/10 transition-colors hover:ring-black/25"
                >
                  {job.isHidden ? (
                    <RiEyeOffLine className="text-gray-500" size={16} />
                  ) : (
                    <RiEyeLine className="text-green-600" size={16} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={(e) => deleteJob(e, job._id)}
                  title="Delete"
                  aria-label={`Delete ${job.title || "job"}`}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-red-50 text-red-600 ring-1 ring-red-200 transition-colors hover:bg-red-600 hover:text-white hover:ring-red-600"
                >
                  <RiDeleteBinLine size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
