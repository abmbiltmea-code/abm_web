"use client";


import AdminLoadable from "@/app/components/admin/common/AdminLoadable";
import AdminVisitLink from "@/app/components/admin/common/AdminVisitLink";
import AdminPageActions from "@/app/components/admin/common/AdminPageActions";
import AdminSubmitButton from "@/app/components/admin/common/AdminSubmitButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { ImageUploader } from "@/components/ui/image-uploader";
import AdminItemContainer from "@/app/components/admin/common/AdminItemContainer";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  AdminField,
  AdminFieldGrid,
  AdminRepeater,
  AdminRepeaterItem,
  AdminSectionBody,
  AdminSubsection,
} from "@/app/components/admin/common/AdminLayout";
import { useUnsavedChanges } from "@/app/components/admin/common/useUnsavedChanges";
import TinyEditor from "../common/TinyMceEditor";
import AdminSelect from "../common/AdminSelect";
import { Check, Plus, Star, Wand2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import Image from "next/image";
import { RiDraggable } from "react-icons/ri";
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
  rectSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

type GalleryImage = { id: string; url: string; alt: string };

function SortableGalleryImage({
  image,
  position,
}: {
  image: GalleryImage;
  position: number;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: image.id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 10 : undefined,
      }}
      className="relative aspect-[4/3] cursor-grab touch-none overflow-hidden rounded-lg border border-black/10 bg-[#FAFAF9] active:cursor-grabbing"
      {...attributes}
      {...listeners}
    >
      {image.url ? (
        <Image
          fill
          sizes="160px"
          src={image.url}
          alt={image.alt || ""}
          className="pointer-events-none object-cover"
        />
      ) : (
        <span className="flex h-full items-center justify-center text-[12px] text-secondary/45">
          No image
        </span>
      )}
      <span className="absolute left-1.5 top-1.5 flex h-6 min-w-6 items-center justify-center rounded-md bg-secondary px-1.5 text-[11px] font-semibold text-white">
        {position}
      </span>
      <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-md bg-white/90 text-black/60">
        <RiDraggable size={16} />
      </span>
    </div>
  );
}

interface Entry {
  _id: string;
  title: string;
}

interface ProjectItemForm {
  isHidden: boolean;
  title: string;
  slug: string;
  seo: { metaTitle: string; metaDescription: string; script: string };
  featured: boolean;
  status: string;
  location: string;
  division: string;
  sector: string[];
  thumbImage: string;
  thumbImageAlt: string;
  images: { url: string; alt: string }[];
  client: string;
  consultant: string;
  duration: string;
  projectValue: string;
  scopeOfWorks: {
    items: { title: string }[];
  };
  cta: {
    isHidden: boolean;
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    button: { text: string; link: string };
  };
}

export default function ProjectItemDetail() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const isNew = params.id === "new";

  const { register, handleSubmit, setValue, control, watch, getValues } =
    useForm<ProjectItemForm>({
      defaultValues: {
        images: [],
        scopeOfWorks: { items: [] },
        isHidden: false,
        featured: false,
        sector: [],
      },
    });

  const {
    fields: imageFields,
    append: appendImage,
    remove: removeImage,
    replace: replaceImage,
  } = useFieldArray({ control, name: "images" });

  // Gallery reorder: drag in a dialog, then apply to the form. Saved with "Save Project".
  const [imageReorderOpen, setImageReorderOpen] = useState(false);
  const [orderedImages, setOrderedImages] = useState<GalleryImage[]>([]);
  const imageSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const openImageReorder = () => {
    const current = getValues("images") || [];
    setOrderedImages(
      imageFields.map((field, i) => ({
        id: field.id,
        url: current[i]?.url ?? "",
        alt: current[i]?.alt ?? "",
      })),
    );
    setImageReorderOpen(true);
  };

  const handleImageDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    setOrderedImages((prev) =>
      arrayMove(
        prev,
        prev.findIndex((img) => img.id === active.id),
        prev.findIndex((img) => img.id === over.id),
      ),
    );
  };

  const applyImageOrder = () => {
    replaceImage(orderedImages.map(({ url, alt }) => ({ url, alt })));
    setImageReorderOpen(false);
  };

  const {
    fields: scopeFields,
    append: appendScope,
    remove: removeScope,
    replace: replaceScope,
  } = useFieldArray({ control, name: "scopeOfWorks.items" });

  const [content, setContent] = useState("");
  const [savedContent, setSavedContent] = useState<string | null>(null);
  const contentDirty = savedContent !== null && content !== savedContent;
  // Every form key is sent in the Save payload, so nothing is ignored.
  const { isDirty, markClean, changes } = useUnsavedChanges(control, getValues);
  const [statuses, setStatuses] = useState<Entry[]>([]);
  const [locations, setLocations] = useState<Entry[]>([]);
  const [divisions, setDivisions] = useState<Entry[]>([]);
  const [sectors, setSectors] = useState<Entry[]>([]);
  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);

  const fetchLookups = async () => {
    try {
      const [projectsRes, divisionsRes, sectorsRes] = await Promise.all([
        fetch("/api/admin/projects"),
        fetch("/api/admin/divisions"),
        fetch("/api/admin/sector"),
      ]);

      if (projectsRes.ok) {
        const { data } = await projectsRes.json();
        setStatuses(data.statuses || []);
        setLocations(data.locations || []);
      }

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
          (data.secondSection?.sectors || []).map(
            (s: { _id: string; title: string }) => ({
              _id: s._id,
              title: s.title,
            }),
          ),
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchProject = async () => {
    try {
      const res = await fetch(`/api/admin/projects/items/${params.id}`);
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType?.includes("application/json")) {
        toast.error("Failed to load project");
        return;
      }
      const { data } = await res.json();
      setValue("isHidden", data.isHidden ?? false);
      setValue("title", data.title);
      setValue("slug", data.slug);
      setValue("seo.metaTitle", data.seo?.metaTitle || "");
      setValue("seo.metaDescription", data.seo?.metaDescription || "");
      setValue("seo.script", data.seo?.script || "");
      setValue("featured", data.featured ?? false);
      setValue("status", data.status || "");
      setValue("location", data.location || "");
      setValue("division", data.division || "");

      const sectorRaw = data.sector;
      const sectorArray = Array.isArray(sectorRaw)
        ? sectorRaw
        : sectorRaw
          ? [sectorRaw]
          : [];
      setValue(
        "sector",
        sectorArray.map((s: string | { _id: string }) =>
          typeof s === "string" ? s : s._id,
        ),
      );

      setValue("thumbImage", data.thumbImage);
      setValue("thumbImageAlt", data.thumbImageAlt);
      setValue("images", data.images || []);
      replaceImage(data.images || []);
      setValue("client", data.client);
      setValue("consultant", data.consultant);
      setValue("duration", data.duration);
      setValue("projectValue", data.projectValue);
      setValue("scopeOfWorks", data.scopeOfWorks || { items: [] });
      replaceScope(data.scopeOfWorks?.items || []);
      setValue(
        "cta",
        data.cta || {
          isHidden: false,
          title: "",
          description: "",
          image: "",
          imageAlt: "",
          button: { text: "", link: "" },
        },
      );

      setContent(data.content || "");
    } catch (e) {
      console.error(e);
      toast.error("Failed to load project");
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (formData: ProjectItemForm) => {
    setIsSaving(true);
    try {
      const payload = {
        ...formData,
        content,
        division: formData.division || undefined,
        status: formData.status || undefined,
        location: formData.location || undefined,
      };
      const res = await fetch(
        isNew
          ? "/api/admin/projects/items"
          : `/api/admin/projects/items/${params.id}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const { message } = await res.json();
      if (res.ok) {
        toast.success(message || "Project saved");
        markClean();
        setSavedContent(content);
        router.push("/4bm-4dm1n/projects");
      } else {
        toast.error(message || "Failed to save project");
      }
    } catch (e) {
      console.error(e);
      toast.error("Something went wrong");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      await fetchLookups();
      if (!isNew) await fetchProject();
    };
    load().then(() => markClean());
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <AdminVisitLink
        href={isNew ? null : watch("slug") ? `/projects/${watch("slug")}` : null}
        title={watch("title") || (isNew ? "New Project" : null)}
      />
      <AdminLoadable loading={isLoading}>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
        <AdminItemContainer defaultOpen>
          <Label main>Project Details</Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title">
                <Input {...register("title")} placeholder="Project Title" />
              </AdminField>
              <AdminField label="Slug" hint="Used in the page URL: /projects/your-slug">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-secondary/40">
                      /projects/
                    </span>
                    <Input
                      {...register("slug")}
                      placeholder="project-slug"
                      className="pl-[74px]"
                    />
                  </div>
                  <button
                    type="button"
                    title="Generate the slug from the title"
                    onClick={() =>
                      setValue(
                        "slug",
                        (watch("title") || "")
                          .trim()
                          .toLowerCase()
                          .replace(/[^a-z0-9\s-]/g, "")
                          .replace(/\s+/g, "-")
                          .replace(/-+/g, "-"),
                        { shouldDirty: true },
                      )
                    }
                    className="flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-black/[0.14] bg-white px-3.5 text-[13px] font-medium text-secondary shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-secondary hover:bg-secondary hover:text-white"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    From title
                  </button>
                </div>
              </AdminField>
              <AdminField label="Featured" full>
                <Controller
                  name="featured"
                  control={control}
                  render={({ field }) => (
                    <button
                      type="button"
                      role="switch"
                      aria-checked={!!field.value}
                      onClick={() => field.onChange(!field.value)}
                      onBlur={field.onBlur}
                      ref={field.ref}
                      className={`flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl border px-4 py-3 text-left transition-colors lg:max-w-[calc(50%-10px)] ${
                        field.value
                          ? "border-primary/30 bg-primary/[0.04]"
                          : "border-black/[0.1] bg-[#FAFAF9] hover:border-black/20"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                            field.value
                              ? "bg-primary text-white"
                              : "bg-black/[0.06] text-secondary/50"
                          }`}
                        >
                          <Star className="h-4 w-4" fill={field.value ? "currentColor" : "none"} />
                        </span>
                        <span className="flex flex-col">
                          <span className="text-[14px] font-medium text-secondary">
                            Show on Home page
                          </span>
                          <span className="text-[12px] text-secondary/55">
                            {field.value
                              ? "Featured in the home page projects"
                              : "Not featured on the home page"}
                          </span>
                        </span>
                      </span>
                      <span
                        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                          field.value ? "bg-primary" : "bg-black/15"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[left] duration-200 ${
                            field.value ? "left-[22px]" : "left-0.5"
                          }`}
                        />
                      </span>
                    </button>
                  )}
                />
              </AdminField>
            </AdminFieldGrid>

            <AdminSubsection title="Classification">
              <AdminFieldGrid cols={3}>
                <AdminField label="Status">
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <AdminSelect
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select status"
                        options={statuses.map((s) => ({ value: s._id, label: s.title }))}
                      />
                    )}
                  />
                </AdminField>
                <AdminField label="Location">
                  <Controller
                    name="location"
                    control={control}
                    render={({ field }) => (
                      <AdminSelect
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select location"
                        options={locations.map((l) => ({ value: l._id, label: l.title }))}
                      />
                    )}
                  />
                </AdminField>
                <AdminField label="Division">
                  <Controller
                    name="division"
                    control={control}
                    render={({ field }) => (
                      <AdminSelect
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select division"
                        options={divisions.map((d) => ({ value: d._id, label: d.title }))}
                      />
                    )}
                  />
                </AdminField>
                <AdminField label="Sectors" hint="Pick one or more" full>
                  <Controller
                    name="sector"
                    control={control}
                    render={({ field }) => (
                      <div className="flex flex-wrap gap-2">
                        {sectors.length === 0 && (
                          <span className="text-[13px] text-secondary/50">No sectors yet</span>
                        )}
                        {sectors.map((s) => {
                          const selected = field.value?.includes(s._id) ?? false;
                          return (
                            <button
                              key={s._id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() =>
                                field.onChange(
                                  selected
                                    ? (field.value || []).filter((id) => id !== s._id)
                                    : [...(field.value || []), s._id],
                                )
                              }
                              className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition-colors ${
                                selected
                                  ? "border-secondary bg-secondary text-white"
                                  : "border-black/[0.14] bg-white text-secondary/75 hover:border-black/30 hover:text-secondary"
                              }`}
                            >
                              {selected ? (
                                <Check className="h-3.5 w-3.5" />
                              ) : (
                                <Plus className="h-3.5 w-3.5 opacity-60" />
                              )}
                              {s.title}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  />
                </AdminField>
              </AdminFieldGrid>
            </AdminSubsection>
          </AdminSectionBody>
        </AdminItemContainer>

        <AdminItemContainer>
          <Label main>Thumbnail</Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Thumbnail">
                <Controller
                  name="thumbImage"
                  control={control}
                  render={({ field }) => (
                    <ImageUploader value={field.value} onChange={field.onChange} />
                  )}
                />
              </AdminField>
              <AdminField label="Thumbnail Alt">
                <Input {...register("thumbImageAlt")} placeholder="Thumbnail Alt" />
              </AdminField>
            </AdminFieldGrid>
          </AdminSectionBody>
        </AdminItemContainer>

        <AdminItemContainer>
          <Label main>Images</Label>
          <AdminSectionBody>
            <AdminRepeater
              title="Gallery"
              count={imageFields.length}
              onAdd={() => appendImage({ url: "", alt: "" })}
              addLabel="Add Image"
              emptyText="No images yet."
              cols={3}
              actions={
                <Button
                  type="button"
                  variant="outline"
                  onClick={openImageReorder}
                  disabled={imageFields.length < 2}
                >
                  Reorder
                </Button>
              }
            >
              {imageFields.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Image"
                  onRemove={() => removeImage(index)}
                >
                  <AdminField label="Image">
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
                  </AdminField>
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

        <AdminItemContainer>
          <Label main>Project Info</Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Client">
                <Input {...register("client")} placeholder="Client" />
              </AdminField>
              <AdminField label="Consultant">
                <Input {...register("consultant")} placeholder="Consultant" />
              </AdminField>
              <AdminField label="Duration">
                <Input {...register("duration")} placeholder="e.g. 18 months" />
              </AdminField>
              <AdminField label="Project Value">
                <Input {...register("projectValue")} placeholder="e.g. AED 50M" />
              </AdminField>
            </AdminFieldGrid>
          </AdminSectionBody>
        </AdminItemContainer>

        <AdminItemContainer>
          <Label main>Scope of Works</Label>
          <AdminSectionBody>
            <AdminRepeater
              title="Items"
              count={scopeFields.length}
              onAdd={() => appendScope({ title: "" })}
              addLabel="Add Item"
              cols={3}
            >
              {scopeFields.map((field, index) => (
                <AdminRepeaterItem
                  key={field.id}
                  index={index}
                  label="Item"
                  onRemove={() => removeScope(index)}
                >
                  <AdminField label="Title">
                    <Input
                      {...register(`scopeOfWorks.items.${index}.title`)}
                      placeholder="Title"
                    />
                  </AdminField>
                </AdminRepeaterItem>
              ))}
            </AdminRepeater>
          </AdminSectionBody>
        </AdminItemContainer>

        <AdminItemContainer>
          <Label main>Content</Label>
          <AdminSectionBody>
            <TinyEditor
              newsContent={content}
              setNewsContent={setContent}
              isLoading={isLoading}
              onReady={setSavedContent}
            />
          </AdminSectionBody>
        </AdminItemContainer>

        <AdminItemContainer>
          <Label
            main
            isHidden={watch("cta.isHidden")}
            onToggleHidden={() =>
              setValue("cta.isHidden", !watch("cta.isHidden"))
            }
          >
            CTA
          </Label>
          <AdminSectionBody>
            <AdminFieldGrid>
              <AdminField label="Title" full>
                <Input {...register("cta.title")} placeholder="Title" />
              </AdminField>
              <AdminField label="Description" full>
                <Textarea
                  {...register("cta.description")}
                  placeholder="Description"
                />
              </AdminField>
              <AdminField label="Image">
                <Controller
                  name={`cta.image`}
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
                <Input {...register(`cta.imageAlt`)} placeholder="Image Alt" />
              </AdminField>
            </AdminFieldGrid>
            <AdminSubsection title="Button">
              <AdminFieldGrid>
                <AdminField label="Button Text">
                  <Input
                    {...register("cta.button.text")}
                    placeholder="Button Text"
                  />
                </AdminField>
                <AdminField label="Button Link">
                  <Input
                    {...register("cta.button.link")}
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
                <Textarea
                  {...register("seo.script")}
                  placeholder='e.g. <script type="application/ld+json">{ ... }</script>'
                />
              </AdminField>
            </AdminFieldGrid>
          </AdminSectionBody>
        </AdminItemContainer>

        <AdminPageActions
          isDirty={isDirty || contentDirty}
          changes={
            contentDirty ? [...changes, { section: "Content", fields: [] }] : changes
          }
        >
          <AdminSubmitButton saving={isSaving} label="Save Project" />
        </AdminPageActions>
      </form>
      </AdminLoadable>

      {/* Reorder Gallery Images */}
      <Dialog open={imageReorderOpen} onOpenChange={setImageReorderOpen}>
        <DialogContent className="max-h-[80vh] flex flex-col sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Reorder Images</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-black/60">
            Drag images into the order they should appear. Click Save Project afterwards to publish the new order.
          </p>
          <div className="overflow-y-auto">
            <DndContext
              sensors={imageSensors}
              collisionDetection={closestCenter}
              onDragEnd={handleImageDragEnd}
            >
              <SortableContext
                items={orderedImages.map((img) => img.id)}
                strategy={rectSortingStrategy}
              >
                <div className="grid grid-cols-2 gap-3 p-1 sm:grid-cols-3 md:grid-cols-4">
                  {orderedImages.map((image, i) => (
                    <SortableGalleryImage key={image.id} image={image} position={i + 1} />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              type="button"
              onClick={() => setImageReorderOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={applyImageOrder}>
              Apply Order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
