"use client";


import AdminLoadable from "@/app/components/admin/common/AdminLoadable";
import AdminPageActions from "@/app/components/admin/common/AdminPageActions";
import AdminSubmitButton from "@/app/components/admin/common/AdminSubmitButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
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
  RiPencilLine,
  RiEyeLine,
  RiEyeOffLine,
  RiDraggable,
  RiMapPin2Line,
  RiBuilding2Line,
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
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  AdminField,
  AdminFieldGrid,
  AdminSectionBody,
  AdminSubsection,
} from "@/app/components/admin/common/AdminLayout";
import { useUnsavedChanges } from "@/app/components/admin/common/useUnsavedChanges";

const ICON_BUTTON =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg ring-1 transition-colors";

interface Entry {
  _id: string;
  title: string;
}

interface ProjectItem {
  _id: string;
  isHidden: boolean;
  title: string;
  thumbImage: string;
  thumbImageAlt: string;
  slug?: string;
  location?: string | null;
  status?: string | null;
  sector?: (string | { _id: string })[] | string | null;
}

interface ProjectsForm {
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
    description: string;
    image: string;
    imageAlt: string;
    button: {
      text: string;
      link: string;
    };
  };
}

type EntryKind = "locations" | "statuses";

function SortableProjectRow({ project }: { project: ProjectItem }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: project._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 border border-black/10 rounded-md px-4 py-3 bg-white"
    >
      <button
        type="button"
        className="cursor-grab active:cursor-grabbing text-black/40 hover:text-black/70"
        {...attributes}
        {...listeners}
      >
        <RiDraggable size={20} />
      </button>
      {project.thumbImage && (
        <Image
          width={100}
          height={100}
          src={project.thumbImage}
          alt={project.thumbImageAlt || ""}
          className="w-8 h-8 object-cover rounded"
        />
      )}
      <span className="text-sm font-medium">
        {project.title || "Untitled Project"}
      </span>
    </div>
  );
}

type ProjectsTab = "page" | "list" | "locations" | "statuses";

export default function ProjectsDetail() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setValue,
    control,
    watch,
    getValues,
    formState: { isSubmitting },
  } = useForm<ProjectsForm>();
  // Items, locations and statuses are component state saved via their own endpoints,
  // not form values, so there is nothing to ignore here.
  const { isDirty, markClean, changes } = useUnsavedChanges(control, getValues);

  const [locations, setLocations] = useState<Entry[]>([]);
  const [statuses, setStatuses] = useState<Entry[]>([]);
  const [items, setItems] = useState<ProjectItem[]>([]);
  const [sectorEntries, setSectorEntries] = useState<Entry[]>([]);

  const [entryDialogOpen, setEntryDialogOpen] = useState(false);
  const [entryKind, setEntryKind] = useState<EntryKind>("locations");
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null);
  const [entryTitle, setEntryTitle] = useState("");
  const [isSavingEntry, setIsSavingEntry] = useState(false);
  const [deleteEntryTarget, setDeleteEntryTarget] = useState<{
    kind: EntryKind;
    entry: Entry;
  } | null>(null);
  const [deleteProjectTarget, setDeleteProjectTarget] =
    useState<ProjectItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [reorderDialogOpen, setReorderDialogOpen] = useState(false);
  const [orderedItems, setOrderedItems] = useState<ProjectItem[]>([]);
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [activeTab, setActiveTab] = useState<ProjectsTab>("page");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
  );

  const fetchData = async () => {
    try {
      const res = await fetch("/api/admin/projects");
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType?.includes("application/json")) {
        toast.error("Failed to load projects data");
        return;
      }

      const { data } = await res.json();
      setValue("seo", data.seo);
      setValue("bannerSection", data.bannerSection);
      setValue("firstSection", data.firstSection);
      setValue("secondSection", data.secondSection);

      setLocations(data.locations || []);
      setStatuses(data.statuses || []);
      setItems(data.items || []);

      // Sector names live in the Sectors page document; used for list pills only.
      try {
        const sectorRes = await fetch("/api/admin/sector");
        if (sectorRes.ok) {
          const { data: sectorData } = await sectorRes.json();
          setSectorEntries(
            (sectorData?.secondSection?.sectors || []).map(
              (sec: { _id: string; title: string }) => ({
                _id: sec._id,
                title: sec.title,
              }),
            ),
          );
        }
      } catch (err) {
        console.error(err);
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to load projects data");
    }
  };

  const onSubmit = async (data: ProjectsForm) => {
    try {
      const res = await fetch("/api/admin/projects", {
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

  const openAddEntry = (kind: EntryKind) => {
    setEntryKind(kind);
    setEditingEntry(null);
    setEntryTitle("");
    setEntryDialogOpen(true);
  };

  const openEditEntry = (kind: EntryKind, entry: Entry) => {
    setEntryKind(kind);
    setEditingEntry(entry);
    setEntryTitle(entry.title);
    setEntryDialogOpen(true);
  };

  const saveEntry = async () => {
    if (!entryTitle.trim()) {
      toast.error("Title is required");
      return;
    }
    setIsSavingEntry(true);
    try {
      const res = await fetch(
        editingEntry
          ? `/api/admin/projects/${entryKind}/${editingEntry._id}`
          : `/api/admin/projects/${entryKind}`,
        {
          method: editingEntry ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: entryTitle }),
        },
      );
      const { data, message } = await res.json();
      if (res.ok) {
        const setter = entryKind === "locations" ? setLocations : setStatuses;
        if (editingEntry) {
          setter((prev) => prev.map((e) => (e._id === data._id ? data : e)));
        } else {
          setter((prev) => [...prev, data]);
        }
        toast.success(message);
        setEntryDialogOpen(false);
      } else {
        toast.error(message);
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsSavingEntry(false);
    }
  };

  const confirmDeleteEntry = async () => {
    if (!deleteEntryTarget) return;
    const { kind, entry } = deleteEntryTarget;
    try {
      const res = await fetch(`/api/admin/projects/${kind}/${entry._id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const setter = kind === "locations" ? setLocations : setStatuses;
        setter((prev) => prev.filter((e) => e._id !== entry._id));
        toast.success(
          `${kind === "locations" ? "Location" : "Status"} deleted`,
        );
        setDeleteEntryTarget(null);
      } else {
        const { message } = await res.json();
        toast.error(message);
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const toggleProjectHidden = async (
    e: React.MouseEvent,
    project: ProjectItem,
  ) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/admin/projects/items/${project._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isHidden: !project.isHidden }),
      });
      if (res.ok) {
        setItems((prev) =>
          prev.map((p) =>
            p._id === project._id ? { ...p, isHidden: !p.isHidden } : p,
          ),
        );
        toast.success(project.isHidden ? "Project shown" : "Project hidden");
      } else {
        const { message } = await res.json();
        toast.error(message);
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const confirmDeleteProject = async () => {
    if (!deleteProjectTarget) return;
    try {
      const res = await fetch(
        `/api/admin/projects/items/${deleteProjectTarget._id}`,
        { method: "DELETE" },
      );
      if (res.ok) {
        setItems((prev) =>
          prev.filter((p) => p._id !== deleteProjectTarget._id),
        );
        toast.success("Project deleted");
        setDeleteProjectTarget(null);
      } else {
        const { message } = await res.json();
        toast.error(message);
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const openReorder = () => {
    setOrderedItems(items);
    setReorderDialogOpen(true);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setOrderedItems((prev) => {
      const oldIndex = prev.findIndex((p) => p._id === active.id);
      const newIndex = prev.findIndex((p) => p._id === over.id);
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  const saveOrder = async () => {
    setIsSavingOrder(true);
    try {
      const res = await fetch("/api/admin/projects/items/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: orderedItems.map((p) => p._id) }),
      });
      const { message } = await res.json();
      if (res.ok) {
        setItems(orderedItems);
        toast.success(message);
        setReorderDialogOpen(false);
      } else {
        toast.error(message);
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsSavingOrder(false);
    }
  };

  const [isPageLoading, setIsPageLoading] = useState(true);

  useEffect(() => {
    fetchData().finally(() => {
      setIsPageLoading(false);
      markClean();
    });
  }, []);

  const locationTitles = new Map(locations.map((l) => [l._id, l.title]));
  const statusTitles = new Map(statuses.map((s) => [s._id, s.title]));
  const sectorTitles = new Map(sectorEntries.map((s) => [s._id, s.title]));

  const getPills = (project: ProjectItem) => {
    const rawSectors = Array.isArray(project.sector)
      ? project.sector
      : project.sector
        ? [project.sector]
        : [];
    return {
      location: project.location
        ? locationTitles.get(project.location)
        : undefined,
      status: project.status ? statusTitles.get(project.status) : undefined,
      sectors: rawSectors
        .map((sec) => sectorTitles.get(typeof sec === "string" ? sec : sec._id))
        .filter((t): t is string => Boolean(t)),
    };
  };

  const filteredItems = items.filter((project) =>
    project.title?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const renderEntryCard = (
    kind: EntryKind,
    title: string,
    entries: Entry[],
    noun: string,
  ) => (
    <section className="flex h-fit flex-col overflow-hidden rounded-2xl border border-black/10 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-black/[0.07] px-5 py-4">
        <div className="flex items-center gap-2">
          <h3 className="font-tasa text-[14px] font-semibold uppercase tracking-[0.08em] text-secondary/80">
            {title}
          </h3>
          <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[11px] font-semibold text-secondary/60">
            {entries.length}
          </span>
        </div>
        <Button type="button" addItem onClick={() => openAddEntry(kind)}>
          + Add
        </Button>
      </div>
      <div className="flex flex-col gap-2 p-5">
        {entries.length === 0 && (
          <p className="rounded-xl border border-dashed border-black/10 bg-[#FAFAF9] px-4 py-6 text-center text-[13px] text-secondary/45">
            No {title.toLowerCase()} yet.
          </p>
        )}
        {entries.map((entry) => (
          <div
            key={entry._id}
            className="flex items-center justify-between gap-3 rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 transition-colors hover:border-black/[0.16]"
          >
            <span className="min-w-0 truncate text-sm font-medium">
              {entry.title}
            </span>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                title={`Edit ${noun}`}
                aria-label={`Edit ${noun}`}
                className={`${ICON_BUTTON} text-secondary/70 ring-black/10 hover:bg-black/[0.04] hover:text-secondary`}
                onClick={() => openEditEntry(kind, entry)}
              >
                <RiPencilLine size={16} />
              </button>
              <button
                type="button"
                title={`Delete ${noun}`}
                aria-label={`Delete ${noun}`}
                className={`${ICON_BUTTON} text-red-500 ring-red-200 hover:bg-red-600 hover:text-white hover:ring-red-600`}
                onClick={() => setDeleteEntryTarget({ kind, entry })}
              >
                <RiDeleteBinLine size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <div className="flex flex-col gap-5">
      <AdminTabs
        tabs={[
          { key: "page", label: "Page", dirty: isDirty },
          { key: "list", label: "Project List", count: items.length },
          { key: "locations", label: "Locations", count: locations.length },
          { key: "statuses", label: "Statuses", count: statuses.length },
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
              <AdminField label="Description" full>
                <Textarea
                  {...register("secondSection.description")}
                  placeholder="Description"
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
                <Input
                  {...register("secondSection.imageAlt")}
                  placeholder="Alt Tag"
                />
              </AdminField>
            </AdminFieldGrid>
            <AdminSubsection title="Button">
              <AdminFieldGrid>
                <AdminField label="Button Text">
                  <Input
                    {...register("secondSection.button.text")}
                    placeholder="Button Text"
                  />
                </AdminField>
                <AdminField label="Button Link">
                  <Input
                    {...register("secondSection.button.link")}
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

      {/* Locations / Statuses — each change saves through its own request */}
      <div className={activeTab === "locations" ? "block" : "hidden"}>
        {renderEntryCard("locations", "Locations", locations, "location")}
      </div>
      <div className={activeTab === "statuses" ? "block" : "hidden"}>
        {renderEntryCard("statuses", "Statuses", statuses, "status")}
      </div>

      {/* Projects — full width */}
      <section
        className={`flex-col overflow-hidden rounded-2xl border border-black/10 bg-white ${
          activeTab === "list" ? "flex" : "hidden"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.07] px-5 py-4">
          <div className="flex items-center gap-2">
            <h3 className="font-tasa text-[14px] font-semibold uppercase tracking-[0.08em] text-secondary/80">
              Projects
            </h3>
            <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[11px] font-semibold text-secondary/60">
              {filteredItems.length}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects..."
              className="w-85 max-w-full rounded-[10px]"
            />
            <Button
              type="button"
              variant="outline"
              onClick={openReorder}
              disabled={items.length < 2}
            >
              Reorder
            </Button>
            <Button
              type="button"
              addItem
              data-unsaved-guard
              onClick={() => router.push("/4bm-4dm1n/projects/items/new")}
            >
              + Add Project
            </Button>
          </div>
        </div>
        <div className="flex flex-col gap-3 p-5">
          {filteredItems.length === 0 && (
            <p className="rounded-xl border border-dashed border-black/10 bg-[#FAFAF9] px-4 py-8 text-center text-[13px] text-secondary/45">
              No projects added yet.
            </p>
          )}
          {filteredItems.map((project) => (
            <div
              key={project._id}
              className="group flex items-center justify-between gap-4 rounded-xl border border-black/[0.08] bg-white px-4 py-3.5 transition-all hover:border-primary/30 hover:bg-primary/[0.02] hover:shadow-[0_8px_20px_-14px_rgba(0,0,0,0.3)]"
            >
              <div
                data-unsaved-guard
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-3"
                onClick={() =>
                  router.push(`/4bm-4dm1n/projects/items/${project._id}`)
                }
              >
                {project.thumbImage && (
                  <Image
                    width={100}
                    height={100}
                    src={project.thumbImage}
                    alt={project.thumbImageAlt || ""}
                    className="h-10 w-10 shrink-0 rounded-md object-cover"
                  />
                )}
                <div className="flex min-w-0 flex-col gap-1.5">
                  <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
                    <span className="truncate">
                      {project.title || "Untitled Project"}
                    </span>
                    {project.isHidden && (
                      <span className="text-[10px] uppercase font-semibold text-red-500 border border-red-300 rounded px-1.5 py-0.5">
                        Hidden
                      </span>
                    )}
                  </span>
                  {(() => {
                    const pills = getPills(project);
                    if (!pills.location && !pills.status && !pills.sectors.length)
                      return null;
                    return (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {pills.location && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700">
                            <RiMapPin2Line size={12} />
                            {pills.location}
                          </span>
                        )}
                        {pills.status && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                            {pills.status}
                          </span>
                        )}
                        {pills.sectors.length > 0 && (
                          <span
                            title={pills.sectors.join(", ")}
                            className="inline-flex max-w-[360px] items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                          >
                            <RiBuilding2Line size={12} className="shrink-0" />
                            <span className="truncate">
                              {pills.sectors.join(", ")}
                            </span>
                          </span>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <span
                  className={`${ICON_BUTTON} ring-black/10 hover:bg-black/[0.04]`}
                >
                  <ViewOnSiteButton
                    href={project.slug ? `/projects/${project.slug}` : null}
                    isHidden={project.isHidden}
                    size={16}
                  />
                </span>
                <button
                  type="button"
                  className={`${ICON_BUTTON} ${
                    project.isHidden
                      ? "text-gray-400 ring-black/10 hover:bg-black/[0.04] hover:text-gray-600"
                      : "text-emerald-600 ring-emerald-200 hover:bg-emerald-50"
                  }`}
                  title={project.isHidden ? "Show project" : "Hide project"}
                  aria-label={project.isHidden ? "Show project" : "Hide project"}
                  onClick={(e) => toggleProjectHidden(e, project)}
                >
                  {project.isHidden ? (
                    <RiEyeOffLine size={16} />
                  ) : (
                    <RiEyeLine size={16} />
                  )}
                </button>
                <button
                  type="button"
                  className={`${ICON_BUTTON} text-red-500 ring-red-200 hover:bg-red-600 hover:text-white hover:ring-red-600`}
                  title="Delete project"
                  aria-label="Delete project"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteProjectTarget(project);
                  }}
                >
                  <RiDeleteBinLine size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Location/Status Dialog */}
      <Dialog open={entryDialogOpen} onOpenChange={setEntryDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingEntry ? "Edit" : "Add"}{" "}
              {entryKind === "locations" ? "Location" : "Status"}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label className="font-bold">Title</Label>
            <Input
              value={entryTitle}
              onChange={(e) => setEntryTitle(e.target.value)}
              placeholder="Title"
            />
          </div>
          <DialogFooter>
            <Button type="button" disabled={isSavingEntry} onClick={saveEntry}>
              {isSavingEntry ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Location/Status Confirm */}
      <Dialog
        open={!!deleteEntryTarget}
        onOpenChange={(open) => !open && setDeleteEntryTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Delete{" "}
              {deleteEntryTarget?.kind === "locations" ? "Location" : "Status"}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-black/60">
            Are you sure you want to delete{" "}
            <span className="font-semibold font-tasa text-secondary">
              {deleteEntryTarget?.entry.title}
            </span>
            ?
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              type="button"
              onClick={() => setDeleteEntryTarget(null)}
            >
              No
            </Button>
            <Button type="button" onClick={confirmDeleteEntry}>
              Yes, Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Project Confirm */}
      <Dialog
        open={!!deleteProjectTarget}
        onOpenChange={(open) => !open && setDeleteProjectTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Project</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-black/60">
            Are you sure you want to delete{" "}
            <span className="font-semibold font-tasa text-secondary">
              {deleteProjectTarget?.title}
            </span>
            ? This cannot be undone.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              type="button"
              onClick={() => setDeleteProjectTarget(null)}
            >
              No
            </Button>
            <Button type="button" onClick={confirmDeleteProject}>
              Yes, Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reorder Projects */}
      <Dialog open={reorderDialogOpen} onOpenChange={setReorderDialogOpen}>
        <DialogContent className="max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Reorder Projects</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-2 overflow-y-auto">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={orderedItems.map((p) => p._id)}
                strategy={verticalListSortingStrategy}
              >
                {orderedItems.map((project) => (
                  <SortableProjectRow key={project._id} project={project} />
                ))}
              </SortableContext>
            </DndContext>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              type="button"
              onClick={() => setReorderDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={isSavingOrder}
              onClick={saveOrder}
            >
              {isSavingOrder ? "Saving..." : "Save Order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
