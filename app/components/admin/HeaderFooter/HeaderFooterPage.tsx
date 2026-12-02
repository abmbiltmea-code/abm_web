"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ImageUploader } from "@/components/ui/image-uploader";
import AdminItemContainer from "@/app/components/admin/common/AdminItemContainer";
import {
  Control,
  Controller,
  UseFormRegister,
  useFieldArray,
  useForm,
} from "react-hook-form";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import {
  RiArrowDownLine,
  RiArrowUpLine,
  RiDeleteBinLine,
} from "react-icons/ri";
import type { CommonData } from "@/app/types/common";

type CommonForm = CommonData;
type LinkListName = "footer.navLinks" | "footer.legalLinks" | "socialLinks";

/* ---------- small shared controls ---------- */

function RowActions({
  index,
  total,
  move,
  remove,
}: {
  index: number;
  total: number;
  move: (from: number, to: number) => void;
  remove: (index: number) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        disabled={index === 0}
        onClick={() => move(index, index - 1)}
        aria-label="Move up"
      >
        <RiArrowUpLine size={16} />
      </Button>
      <Button
        type="button"
        disabled={index === total - 1}
        onClick={() => move(index, index + 1)}
        aria-label="Move down"
      >
        <RiArrowDownLine size={16} />
      </Button>
      <Button type="button" onClick={() => remove(index)} aria-label="Remove">
        <RiDeleteBinLine size={16} />
      </Button>
    </div>
  );
}

/** Editable list of { label, href } rows. */
function LinkList({
  name,
  control,
  register,
  addLabel,
}: {
  name: LinkListName;
  control: Control<CommonForm>;
  register: UseFormRegister<CommonForm>;
  addLabel: string;
}) {
  const { fields, append, remove, move } = useFieldArray({ control, name });

  return (
    <div className="flex flex-col gap-3">
      {fields.map((field, index) => (
        <div
          key={field.id}
          className="grid grid-cols-[1fr_1fr_auto] gap-3 items-center"
        >
          <Input
            {...register(`${name}.${index}.label` as const)}
            placeholder="Label"
          />
          <Input
            {...register(`${name}.${index}.href` as const)}
            placeholder="Link (e.g. /contact-us or https://...)"
          />
          <RowActions
            index={index}
            total={fields.length}
            move={move}
            remove={remove}
          />
        </div>
      ))}
      <div className="flex justify-end">
        <Button
          type="button"
          addItem
          onClick={() => append({ label: "", href: "" })}
        >
          + {addLabel}
        </Button>
      </div>
    </div>
  );
}

/** Dropdown links under one main navigation item. */
function NavSubItems({
  navIndex,
  control,
  register,
}: {
  navIndex: number;
  control: Control<CommonForm>;
  register: UseFormRegister<CommonForm>;
}) {
  const { fields, append, remove, move } = useFieldArray({
    control,
    name: `header.navItems.${navIndex}.subItems` as const,
  });

  return (
    <div className="flex flex-col gap-3 pl-4 border-l-2 border-black/10">
      <Label className="font-bold">Dropdown Links</Label>
      {fields.length === 0 && (
        <p className="text-sm text-black/50">
          No dropdown. This item links directly to the URL above.
        </p>
      )}
      {fields.map((field, index) => (
        <div
          key={field.id}
          className="grid grid-cols-[1fr_1fr_auto] gap-3 items-center"
        >
          <Input
            {...register(
              `header.navItems.${navIndex}.subItems.${index}.label` as const,
            )}
            placeholder="Label"
          />
          <Input
            {...register(
              `header.navItems.${navIndex}.subItems.${index}.href` as const,
            )}
            placeholder="Link"
          />
          <RowActions
            index={index}
            total={fields.length}
            move={move}
            remove={remove}
          />
        </div>
      ))}
      <div>
        <Button
          type="button"
          addItem
          onClick={() => append({ label: "", href: "" })}
        >
          + Add Dropdown Link
        </Button>
      </div>
    </div>
  );
}

/* ---------- page ---------- */

export default function HeaderFooterPage() {
  const { register, handleSubmit, control, reset } = useForm<CommonForm>();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDefault, setIsDefault] = useState(false);

  const navItems = useFieldArray({ control, name: "header.navItems" });
  const menuItems = useFieldArray({ control, name: "header.menuItems" });

  const fetchData = async () => {
    try {
      const res = await fetch("/api/admin/common");
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType?.includes("application/json")) {
        toast.error("Failed to load header & footer");
        return;
      }
      const { data, isDefault } = await res.json();
      setIsDefault(!!isDefault);
      reset({
        header: data.header,
        footer: data.footer,
        socialLinks: data.socialLinks,
      });
    } catch (e) {
      console.error(e);
      toast.error("Failed to load header & footer");
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: CommonForm) => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/common", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          header: data.header,
          footer: data.footer,
          socialLinks: data.socialLinks,
        }),
      });
      const { message } = await res.json();
      if (res.ok) {
        toast.success(message);
        setIsDefault(false);
      } else {
        toast.error(message);
      }
    } catch (e) {
      console.error(e);
      toast.error("Something went wrong");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (isLoading) {
    return <p className="p-5 text-sm text-black/60">Loading…</p>;
  }

  return (
    <div className="flex flex-col gap-5">
      {isDefault && (
        <div className="rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          These are the website&apos;s current header and footer values. They
          haven&apos;t been saved here yet. Click <b>Page Submit</b> to start
          managing them from this page.
        </div>
      )}

      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
        {/* ================= HEADER ================= */}
        <AdminItemContainer>
          <Label main>Header: Logo</Label>
          <div className="p-5 grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label className="font-bold">Logo</Label>
              <Controller
                name="header.logo"
                control={control}
                render={({ field }) => (
                  <ImageUploader value={field.value} onChange={field.onChange} />
                )}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="font-bold">Logo Alt Text</Label>
              <Input {...register("header.logoAlt")} placeholder="ABM Logo" />
            </div>
          </div>
        </AdminItemContainer>

        <AdminItemContainer>
          <Label main>Header: Main Navigation</Label>
          <div className="p-5 flex flex-col gap-4">
            <p className="text-sm text-black/60">
              Shown in the desktop header bar and at the top of the mobile
              menu. Leave the link empty for items that open a dropdown.
            </p>
            {navItems.fields.map((field, index) => (
              <div
                key={field.id}
                className="border border-black/10 rounded-lg p-4 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <Label className="font-bold">Menu Item {index + 1}</Label>
                  <RowActions
                    index={index}
                    total={navItems.fields.length}
                    move={navItems.move}
                    remove={navItems.remove}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    {...register(`header.navItems.${index}.label` as const)}
                    placeholder="Label (e.g. PROJECTS)"
                  />
                  <Input
                    {...register(`header.navItems.${index}.href` as const)}
                    placeholder="Link (leave empty if it has a dropdown)"
                  />
                </div>
                <NavSubItems
                  navIndex={index}
                  control={control}
                  register={register}
                />
              </div>
            ))}
            <div className="flex justify-end">
              <Button
                type="button"
                addItem
                onClick={() =>
                  navItems.append({ label: "", href: "", subItems: [] })
                }
              >
                + Add Menu Item
              </Button>
            </div>
          </div>
        </AdminItemContainer>

        <AdminItemContainer>
          <Label main>Header: Fullscreen Menu Links</Label>
          <div className="p-5 flex flex-col gap-4">
            <p className="text-sm text-black/60">
              Shown in the fullscreen menu (hamburger button) on desktop, with
              the image displayed on hover. They are also listed at the end of
              the mobile menu.
            </p>
            <div className="grid grid-cols-2 gap-4">
              {menuItems.fields.map((field, index) => (
                <div
                  key={field.id}
                  className="border border-black/10 rounded-lg p-4 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between">
                    <Label className="font-bold">Link {index + 1}</Label>
                    <RowActions
                      index={index}
                      total={menuItems.fields.length}
                      move={menuItems.move}
                      remove={menuItems.remove}
                    />
                  </div>
                  <Input
                    {...register(`header.menuItems.${index}.label` as const)}
                    placeholder="Label"
                  />
                  <Input
                    {...register(`header.menuItems.${index}.href` as const)}
                    placeholder="Link"
                  />
                  <Label className="font-bold">Image</Label>
                  <Controller
                    name={`header.menuItems.${index}.image` as const}
                    control={control}
                    render={({ field }) => (
                      <ImageUploader
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                  <Input
                    {...register(`header.menuItems.${index}.imageAlt` as const)}
                    placeholder="Image Alt Text"
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <Button
                type="button"
                addItem
                onClick={() =>
                  menuItems.append({
                    label: "",
                    href: "",
                    image: "",
                    imageAlt: "",
                  })
                }
              >
                + Add Link
              </Button>
            </div>
          </div>
        </AdminItemContainer>

        {/* ================= FOOTER ================= */}
        <AdminItemContainer>
          <Label main>Footer: Logo &amp; Contact Details</Label>
          <div className="p-5 flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label className="font-bold">Logo</Label>
                <Controller
                  name="footer.logo"
                  control={control}
                  render={({ field }) => (
                    <ImageUploader
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label className="font-bold">Logo Alt Text</Label>
                <Input
                  {...register("footer.logoAlt")}
                  placeholder="ABM Logo"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label className="font-bold">Address</Label>
                <Textarea
                  {...register("footer.address.value")}
                  placeholder="Address"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label className="font-bold">Address Map Link</Label>
                <Input
                  {...register("footer.address.link")}
                  placeholder="https://maps.app.goo.gl/..."
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label className="font-bold">Phone</Label>
                <Input
                  {...register("footer.phone")}
                  placeholder="+971 4 3439444"
                />
                <p className="text-xs text-black/50">
                  The tap-to-call link is created automatically.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Label className="font-bold">Email</Label>
                <Input
                  {...register("footer.email")}
                  placeholder="name@abmgroup.ae"
                />
                <p className="text-xs text-black/50">
                  The email link is created automatically.
                </p>
              </div>
            </div>
          </div>
        </AdminItemContainer>

        <AdminItemContainer>
          <Label main>Footer: Navigation Links</Label>
          <div className="p-5">
            <LinkList
              name="footer.navLinks"
              control={control}
              register={register}
              addLabel="Add Link"
            />
          </div>
        </AdminItemContainer>

        <AdminItemContainer>
          <Label main>Footer: Legal Links</Label>
          <div className="p-5">
            <LinkList
              name="footer.legalLinks"
              control={control}
              register={register}
              addLabel="Add Legal Link"
            />
          </div>
        </AdminItemContainer>

        {/* ================= SHARED ================= */}
        <AdminItemContainer>
          <Label main>Social Links</Label>
          <div className="p-5 flex flex-col gap-4">
            <p className="text-sm text-black/60">
              Shown in the footer and in the header&apos;s fullscreen and
              mobile menus.
            </p>
            <LinkList
              name="socialLinks"
              control={control}
              register={register}
              addLabel="Add Social Link"
            />
          </div>
        </AdminItemContainer>

        <div className="fixed top-4 right-8 z-50">
          <Button
            type="submit"
            disabled={isSaving}
            className="cursor-pointer border-2 border-white hover:text-white text-[14px] shadow-lg"
          >
            {isSaving ? "Saving..." : "Page Submit"}
          </Button>
        </div>
      </form>
    </div>
  );
}
