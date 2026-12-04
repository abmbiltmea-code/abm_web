"use client";


import AdminLoadable from "@/app/components/admin/common/AdminLoadable";
import AdminPageActions from "@/app/components/admin/common/AdminPageActions";
import AdminSubmitButton from "@/app/components/admin/common/AdminSubmitButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import {
  AdminField,
  AdminFieldGrid,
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
import {
  RiAddLine,
  RiDeleteBinLine,
  RiPencilLine,
  RiEyeLine,
  RiEyeOffLine,
} from "react-icons/ri";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface Category {
  _id: string;
  title: string;
  isHidden?: boolean;
}

interface GalleryItem {
  _id: string;
  isHidden: boolean;
  title: string;
  images: { url: string; alt: string }[];
  category: string | null;
}

interface GalleryForm {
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
  };
}

type ContentTab = "list" | "category" | "page";

export default function GalleryDetail() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setValue,
    control,
    watch,
    getValues,
    formState: { isSubmitting },
  } = useForm<GalleryForm>();
  // categories and albums live outside this form and save through their own endpoints
  const { isDirty, markClean, changes } = useUnsavedChanges(control, getValues);

  const [categories, setCategories] = useState<Category[]>([]);
  const [activeTab, setActiveTab] = useState<ContentTab>("page");
  const [items, setItems] = useState<GalleryItem[]>([]);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryTitle, setCategoryTitle] = useState("");
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedGalleryItem, setSelectedGalleryItem] =
    useState<GalleryItem | null>(null);

  const openDeleteGalleryItem = (e: React.MouseEvent, sector: GalleryItem) => {
    e.stopPropagation();
    setSelectedGalleryItem(sector);
    setDeleteDialogOpen(true);
  };

  const fetchData = async () => {
    try {
      const res = await fetch("/api/admin/gallery");
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType?.includes("application/json")) {
        toast.error("Failed to load gallery data");
        return;
      }

      const { data } = await res.json();
      setValue("seo", data.seo);
      setValue("bannerSection", data.bannerSection);
      setValue("firstSection", data.firstSection);

      setCategories(data.categories || []);
      setItems(data.items || []);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load gallery data");
    }
  };

  const onSubmit = async (data: GalleryForm) => {
    try {
      const res = await fetch("/api/admin/gallery", {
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

  const openAddCategory = () => {
    setEditingCategory(null);
    setCategoryTitle("");
    setDialogOpen(true);
  };

  const openEditCategory = (category: Category) => {
    setEditingCategory(category);
    setCategoryTitle(category.title);
    setDialogOpen(true);
  };

  const saveCategory = async () => {
    if (!categoryTitle.trim()) {
      toast.error("Category title is required");
      return;
    }
    setIsSavingCategory(true);
    try {
      const res = await fetch(
        editingCategory
          ? `/api/admin/gallery/categories/${editingCategory._id}`
          : "/api/admin/gallery/categories",
        {
          method: editingCategory ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: categoryTitle }),
        },
      );
      const { data, message } = await res.json();
      if (res.ok) {
        if (editingCategory) {
          setCategories((prev) =>
            prev.map((c) => (c._id === data._id ? data : c)),
          );
        } else {
          setCategories((prev) => [...prev, data]);
        }
        toast.success(message);
        setDialogOpen(false);
      } else {
        toast.error(message);
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsSavingCategory(false);
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/gallery/categories/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCategories((prev) => prev.filter((c) => c._id !== id));
        setItems((prev) =>
          prev.map((i) => (i.category === id ? { ...i, category: null } : i)),
        );
        toast.success("Category deleted");
      } else {
        const { message } = await res.json();
        toast.error(message);
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const deleteItem = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/gallery/items/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setItems((prev) => prev.filter((i) => i._id !== id));
        setDeleteDialogOpen(false);
        toast.success("Item deleted");
      } else {
        const { message } = await res.json();
        toast.error(message);
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const toggleCategoryHidden = async (category: Category) => {
    const next = !category.isHidden;
    try {
      const res = await fetch(`/api/admin/gallery/categories/${category._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isHidden: next }),
      });
      if (res.ok) {
        setCategories((prev) =>
          prev.map((c) =>
            c._id === category._id ? { ...c, isHidden: next } : c,
          ),
        );
        toast.success(next ? "Category hidden" : "Category shown");
      } else {
        const { message } = await res.json();
        toast.error(message);
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const toggleItemHidden = async (e: React.MouseEvent, item: GalleryItem) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/admin/gallery/items/${item._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isHidden: !item.isHidden }),
      });
      if (res.ok) {
        setItems((prev) =>
          prev.map((i) =>
            i._id === item._id ? { ...i, isHidden: !i.isHidden } : i,
          ),
        );
        toast.success(item.isHidden ? "Item shown" : "Item hidden");
      } else {
        const { message } = await res.json();
        toast.error(message);
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const categoryTitleFor = (id: string | null) =>
    categories.find((c) => c._id === id)?.title || "Uncategorized";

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
          { key: "list", label: "Gallery List", count: items.length },
          { key: "category", label: "Category", count: categories.length },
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

      {/* Categories + Albums — separate from page form, saved through their own endpoints */}
      {/* Categories */}
      <section
        className={`flex-col overflow-hidden rounded-2xl border border-black/[0.08] bg-white ${
          activeTab === "category" ? "flex" : "hidden"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.07] px-6 py-4">
          <div className="flex items-center gap-2">
            <h2 className="font-tasa text-[16px] font-semibold text-secondary">
              Categories
            </h2>
            <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[11px] font-semibold text-secondary/60">
              {categories.length}
            </span>
          </div>
          <Button type="button" addItem onClick={openAddCategory}>
            <RiAddLine size={16} />
            Add Category
          </Button>
        </div>
        <div className="flex flex-col gap-2 p-6">
          {categories.length === 0 && (
            <p className="rounded-xl border border-dashed border-black/10 bg-[#FAFAF9] px-4 py-8 text-center text-[13px] text-secondary/45">
              No categories yet.
            </p>
          )}
          {categories.map((category) => (
            <div
              key={category._id}
              className="flex items-center justify-between gap-3 rounded-xl border border-black/[0.08] bg-[#FAFAF9] px-4 py-2.5 transition-colors hover:border-black/[0.16]"
            >
              <span className="flex min-w-0 items-center gap-2 truncate text-[14px] font-medium text-secondary">
                {category.title}
                {category.isHidden && (
                  <span className="rounded-md bg-black/[0.05] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-secondary/55">
                    Hidden
                  </span>
                )}
              </span>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleCategoryHidden(category)}
                  title={category.isHidden ? "Show on website" : "Hide from website"}
                  aria-label={category.isHidden ? "Show on website" : "Hide from website"}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white ring-1 ring-black/10 transition-colors hover:ring-black/25"
                >
                  {category.isHidden ? (
                    <RiEyeOffLine className="text-gray-500" size={16} />
                  ) : (
                    <RiEyeLine className="text-green-600" size={16} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openEditCategory(category)}
                  title="Edit category"
                  aria-label={`Edit ${category.title}`}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white text-secondary/70 ring-1 ring-black/10 transition-colors hover:text-secondary hover:ring-black/25"
                >
                  <RiPencilLine size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => deleteCategory(category._id)}
                  title="Delete category"
                  aria-label={`Delete ${category.title}`}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-red-50 text-red-600 ring-1 ring-red-200 transition-colors hover:bg-red-600 hover:text-white hover:ring-red-600"
                >
                  <RiDeleteBinLine size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Albums */}
      <section
        className={`flex-col overflow-hidden rounded-2xl border border-black/[0.08] bg-white ${
          activeTab === "list" ? "flex" : "hidden"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.07] px-6 py-4">
          <div className="flex items-center gap-2">
            <h2 className="font-tasa text-[16px] font-semibold text-secondary">
              Gallery Items
            </h2>
            <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[11px] font-semibold text-secondary/60">
              {items.length}
            </span>
          </div>
          <Button
            type="button"
            addItem
            data-unsaved-guard
            onClick={() => router.push("/4bm-4dm1n/gallery/items/new")}
          >
            <RiAddLine size={16} />
            Add Item
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-3 p-6 lg:grid-cols-2">
          {items.length === 0 && (
            <p className="rounded-xl border border-dashed border-black/10 bg-[#FAFAF9] px-4 py-8 text-center text-[13px] text-secondary/45 lg:col-span-full">
              No items added yet.
            </p>
          )}
          {items.map((item) => (
            <div
              key={item._id}
              className="group flex items-center justify-between gap-4 rounded-xl border border-black/[0.08] bg-white pr-4 transition-all hover:border-primary/30 hover:bg-primary/[0.02] hover:shadow-[0_8px_20px_-14px_rgba(0,0,0,0.3)]"
            >
              {/* only this part opens the editor, so the action buttons are not caught by the leave guard */}
              <div
                data-unsaved-guard
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-3 pl-4"
                onClick={() => router.push(`/4bm-4dm1n/gallery/items/${item._id}`)}
              >
                {item.images?.[0]?.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.images[0].url}
                    alt={item.images[0].alt || ""}
                    className="h-11 w-11 shrink-0 rounded-lg object-cover ring-1 ring-black/[0.06]"
                  />
                ) : (
                  <span className="h-11 w-11 shrink-0 rounded-lg bg-[#F4F4F2] ring-1 ring-black/[0.06]" />
                )}
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="flex items-center gap-2 truncate text-[14px] font-medium text-secondary">
                    {item.title || "Untitled Item"}
                    {item.isHidden && (
                      <span className="rounded-md bg-black/[0.05] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-secondary/55">
                        Hidden
                      </span>
                    )}
                  </span>
                  <span className="truncate text-[12px] text-secondary/50">
                    {categoryTitleFor(item.category)}
                    {` • ${item.images?.length ?? 0} image${item.images?.length === 1 ? "" : "s"}`}
                  </span>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => toggleItemHidden(e, item)}
                  title={item.isHidden ? "Show on website" : "Hide from website"}
                  aria-label={item.isHidden ? "Show on website" : "Hide from website"}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white ring-1 ring-black/10 transition-colors hover:ring-black/25"
                >
                  {item.isHidden ? (
                    <RiEyeOffLine className="text-gray-500" size={16} />
                  ) : (
                    <RiEyeLine className="text-green-600" size={16} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={(e) => openDeleteGalleryItem(e, item)}
                  title="Delete"
                  aria-label={`Delete ${item.title || "item"}`}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-red-50 text-red-600 ring-1 ring-red-200 transition-colors hover:bg-red-600 hover:text-white hover:ring-red-600"
                >
                  <RiDeleteBinLine size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Category Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Edit Category" : "Add Category"}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label className="font-bold">Title</Label>
            <Input
              value={categoryTitle}
              onChange={(e) => setCategoryTitle(e.target.value)}
              placeholder="Category title"
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              disabled={isSavingCategory}
              onClick={saveCategory}
            >
              {isSavingCategory ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Gallery Item Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Gallery Item</DialogTitle>
          </DialogHeader>

          <p className="text-sm text-black/60">
            Are you sure you want to delete{" "}
            <span className="font-semibold font-tasa text-secondary">{selectedGalleryItem?.title}</span>? This
            cannot be undone.
          </p>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDeleteDialogOpen(false);
                setSelectedGalleryItem(null);
              }}
            >
              No
            </Button>

            <Button
              type="button"
              onClick={() => {
                if (selectedGalleryItem) {
                  deleteItem(selectedGalleryItem._id);
                }
              }}
            >
              Yes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
