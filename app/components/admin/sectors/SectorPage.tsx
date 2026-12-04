"use client";


import AdminLoadable from "@/app/components/admin/common/AdminLoadable";
import AdminPageActions from "@/app/components/admin/common/AdminPageActions";
import AdminSubmitButton from "@/app/components/admin/common/AdminSubmitButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { ImageUploader } from "@/components/ui/image-uploader";
import { Textarea } from "@/components/ui/textarea";
import AdminTabs from "@/app/components/admin/common/AdminTabs";
import ViewOnSiteButton from "@/app/components/admin/common/ViewOnSiteButton";
import AdminItemContainer from "@/app/components/admin/common/AdminItemContainer";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  RiDeleteBinLine,
  RiEyeLine,
  RiEyeOffLine,
  RiBriefcaseLine,
  RiBriefcaseFill,
} from "react-icons/ri";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import Image from "next/image";
import {
  AdminField,
  AdminFieldGrid,
  AdminRepeater,
  AdminRepeaterItem,
  AdminSectionBody,
  AdminSubsection,
} from "@/app/components/admin/common/AdminLayout";
import { useUnsavedChanges } from "@/app/components/admin/common/useUnsavedChanges";

const ICON_BUTTON =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg ring-1 transition-colors";

interface SectorItem {
  _id: string;
  isHidden: boolean;
  projectsOnly: boolean;
  title: string;
  thumbnail: string;
  button?: { text?: string; link?: string };
}

interface SectorsForm {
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
  };
  thirdSection: {
    isHidden: boolean;
    sectionLabel: string;
    title: string;
    items: { title: string }[];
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

type SectorsTab = "list" | "page";

export default function SectorsPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setValue,
    control,
    watch,
    getValues,
    formState: { isSubmitting },
  } = useForm<SectorsForm>();
  // Sectors themselves are not form values (separate state + own endpoints), so nothing to ignore.
  const { isDirty, markClean, changes } = useUnsavedChanges(control, getValues);
  const [sectors, setSectors] = useState<SectorItem[]>([]);
  const [activeTab, setActiveTab] = useState<SectorsTab>("page");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedSector, setSelectedSector] = useState<SectorItem | null>(null);

  const {
    fields: thirdItems,
    append: appendThird,
    remove: removeThird,
    replace: replaceThird,
  } = useFieldArray({
    control,
    name: "thirdSection.items",
  });

  const fetchData = async () => {
    try {
      const res = await fetch("/api/admin/sector");
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType?.includes("application/json")) {
        toast.error("Failed to load sectors data");
        return;
      }

      const { data } = await res.json();
      setValue("seo", data.seo);
      setValue("bannerSection", data.bannerSection);
      setValue("firstSection", data.firstSection);
      setValue("secondSection.isHidden", data.secondSection?.isHidden);
      setValue("thirdSection", data.thirdSection);
      setValue("thirdSection.items", data.thirdSection.items);
      setValue("fourthSection", data.fourthSection);
      setValue("fifthSection", data.fifthSection);

      replaceThird(data.thirdSection.items || []);
      setSectors(data.secondSection?.sectors || []);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load sectors data");
    }
  };

  const onSubmit = async (data: SectorsForm) => {
    try {
      const res = await fetch("/api/admin/sector", {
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

  const deleteSector = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/sector/items/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setSectors((prev) => prev.filter((s) => s._id !== id));
        toast.success("Sector deleted");
        setDeleteDialogOpen(false);
        setSelectedSector(null);
      } else {
        const { message } = await res.json();
        toast.error(message);
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const toggleSectorHidden = async (
    e: React.MouseEvent,
    sector: SectorItem,
  ) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/admin/sector/items/${sector._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isHidden: !sector.isHidden }),
      });
      if (res.ok) {
        setSectors((prev) =>
          prev.map((s) =>
            s._id === sector._id ? { ...s, isHidden: !s.isHidden } : s,
          ),
        );
        toast.success(sector.isHidden ? "Sector shown" : "Sector hidden");
      } else {
        const { message } = await res.json();
        toast.error(message);
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const toggleSectorProjectsOnly = async (
    e: React.MouseEvent,
    sector: SectorItem,
  ) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/admin/sector/items/${sector._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectsOnly: !sector.projectsOnly }),
      });
      if (res.ok) {
        setSectors((prev) =>
          prev.map((s) =>
            s._id === sector._id ? { ...s, projectsOnly: !s.projectsOnly } : s,
          ),
        );
        toast.success(
          sector.projectsOnly
            ? "Now visible everywhere"
            : "Now restricted to Projects only",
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
          { key: "list", label: "Sectors List", count: sectors.length },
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

        {/* Second Section — settings only, sectors handled in the Sectors List tab */}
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
            Second Section — Sectors List
          </Label>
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
              onAdd={() => appendThird({ title: "" })}
              addLabel="Add Item"
              cols={3}
            >
              {thirdItems.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Item"
                  onRemove={() => removeThird(index)}
                >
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

      {/* Sectors list — separate from page form; each change saves through its own request */}
      <section
        className={`flex-col overflow-hidden rounded-2xl border border-black/10 bg-white ${
          activeTab === "list" ? "flex" : "hidden"
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-black/[0.07] px-5 py-4">
          <div className="flex items-center gap-2">
            <h3 className="font-tasa text-[14px] font-semibold uppercase tracking-[0.08em] text-secondary/80">
              Sectors
            </h3>
            <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[11px] font-semibold text-secondary/60">
              {sectors.length}
            </span>
          </div>
          <Button
            type="button"
            addItem
            data-unsaved-guard
            onClick={() => router.push("/4bm-4dm1n/sectors/sector/new")}
          >
            + Add Sector
          </Button>
        </div>
        <div className="flex flex-col gap-3 p-5">
          {sectors.length === 0 && (
            <p className="rounded-xl border border-dashed border-black/10 bg-[#FAFAF9] px-4 py-8 text-center text-[13px] text-secondary/45">
              No sectors added yet.
            </p>
          )}
          {sectors.map((sector) => (
            <div
              key={sector._id}
              className="group flex items-center justify-between gap-4 rounded-xl border border-black/[0.08] bg-white px-4 py-3.5 transition-all hover:border-primary/30 hover:bg-primary/[0.02] hover:shadow-[0_8px_20px_-14px_rgba(0,0,0,0.3)]"
            >
              <div
                data-unsaved-guard
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-3"
                onClick={() =>
                  router.push(`/4bm-4dm1n/sectors/sector/${sector._id}`)
                }
              >
                <Image
                  width={100}
                  height={100}
                  src={sector.thumbnail || "/assets/images/placeholder.png"}
                  alt={sector.title || ""}
                  className="h-9 w-9 shrink-0 rounded-md object-cover"
                />
                <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
                  <span className="truncate">
                    {sector.title || "Untitled Sector"}
                  </span>
                  {sector.isHidden && (
                    <span className="text-[10px] uppercase font-semibold text-red-500 border border-red-300 rounded px-1.5 py-0.5">
                      Hidden
                    </span>
                  )}
                  {sector.projectsOnly && (
                    <span className="text-[10px] uppercase font-semibold text-blue-500 border border-blue-300 rounded px-1.5 py-0.5">
                      Projects Only
                    </span>
                  )}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  onClick={(e) => toggleSectorProjectsOnly(e, sector)}
                  type="button"
                  className={`${ICON_BUTTON} ${
                    sector.projectsOnly
                      ? "text-blue-600 ring-blue-200 hover:bg-blue-50"
                      : "text-gray-400 ring-black/10 hover:bg-black/[0.04] hover:text-gray-600"
                  }`}
                  title={
                    sector.projectsOnly
                      ? "Projects only — click to make global"
                      : "Global — click to restrict to Projects"
                  }
                  aria-label={
                    sector.projectsOnly
                      ? "Make sector global"
                      : "Restrict sector to Projects"
                  }
                >
                  {sector.projectsOnly ? (
                    <RiBriefcaseFill size={16} />
                  ) : (
                    <RiBriefcaseLine size={16} />
                  )}
                </button>
                <span
                  className={`${ICON_BUTTON} ring-black/10 hover:bg-black/[0.04]`}
                >
                  <ViewOnSiteButton
                    href={
                      sector.button?.link ||
                      (sector.title
                        ? `/projects?sector=${encodeURIComponent(sector.title.toLowerCase())}`
                        : null)
                    }
                    isHidden={sector.isHidden}
                    size={16}
                  />
                </span>
                <button
                  onClick={(e) => toggleSectorHidden(e, sector)}
                  type="button"
                  className={`${ICON_BUTTON} ${
                    sector.isHidden
                      ? "text-gray-400 ring-black/10 hover:bg-black/[0.04] hover:text-gray-600"
                      : "text-emerald-600 ring-emerald-200 hover:bg-emerald-50"
                  }`}
                  title={sector.isHidden ? "Show sector" : "Hide sector"}
                  aria-label={sector.isHidden ? "Show sector" : "Hide sector"}
                >
                  {sector.isHidden ? (
                    <RiEyeOffLine size={16} />
                  ) : (
                    <RiEyeLine size={16} />
                  )}
                </button>
                <button
                  type="button"
                  className={`${ICON_BUTTON} text-red-500 ring-red-200 hover:bg-red-600 hover:text-white hover:ring-red-600`}
                  title="Delete sector"
                  aria-label="Delete sector"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSector(sector);
                    setDeleteDialogOpen(true);
                  }}
                >
                  <RiDeleteBinLine size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Category Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Sector</DialogTitle>
          </DialogHeader>

          <p className="text-sm text-black/60">
            Are you sure you want to delete{" "}
            <span className="font-semibold font-tasa text-secondary">
              {selectedSector?.title}
            </span>
            ? This cannot be undone.
          </p>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDeleteDialogOpen(false);
                setSelectedSector(null);
              }}
            >
              No
            </Button>

            <Button
              type="button"
              onClick={() => selectedSector && deleteSector(selectedSector._id)}
            >
              Yes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
