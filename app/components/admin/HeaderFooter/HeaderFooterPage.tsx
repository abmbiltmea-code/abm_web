"use client";

import { useEffect, useState } from "react";
import {
  Control,
  Controller,
  UseFormRegister,
  useFieldArray,
  useForm,
  useWatch,
} from "react-hook-form";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Info, Link2, Plus, Trash2 } from "lucide-react";
import {
  RiFacebookFill,
  RiInstagramLine,
  RiLinkedinFill,
  RiTiktokFill,
  RiTwitterXFill,
  RiWhatsappLine,
  RiYoutubeFill,
} from "react-icons/ri";
import type { IconType } from "react-icons";
import AdminItemContainer from "@/app/components/admin/common/AdminItemContainer";
import {
  AdminField,
  AdminFieldGrid,
  AdminRepeater,
  AdminRepeaterItem,
  AdminSectionBody,
  AdminSubsection,
} from "@/app/components/admin/common/AdminLayout";
import AdminLoadable from "@/app/components/admin/common/AdminLoadable";
import AdminPageActions from "@/app/components/admin/common/AdminPageActions";
import AdminSubmitButton from "@/app/components/admin/common/AdminSubmitButton";
import AdminTabs from "@/app/components/admin/common/AdminTabs";
import { useUnsavedChanges } from "@/app/components/admin/common/useUnsavedChanges";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUploader } from "@/components/ui/image-uploader";
import type { CommonData } from "@/app/types/common";
import { cn } from "@/lib/utils";

type CommonForm = CommonData;
type LinkListName = "footer.navLinks" | "footer.legalLinks" | "socialLinks";
type Tab = "header" | "footer" | "social";

/* ---------- small shared controls ---------- */

const iconBtn =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-secondary/60 ring-1 ring-black/10 transition-colors hover:bg-white hover:text-secondary disabled:pointer-events-none disabled:opacity-35";

function MoveButtons({
  index,
  total,
  move,
}: {
  index: number;
  total: number;
  move: (from: number, to: number) => void;
}) {
  return (
    <>
      <button
        type="button"
        className={iconBtn}
        disabled={index === 0}
        onClick={() => move(index, index - 1)}
        aria-label="Move up"
        title="Move up"
      >
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        className={iconBtn}
        disabled={index === total - 1}
        onClick={() => move(index, index + 1)}
        aria-label="Move down"
        title="Move down"
      >
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
    </>
  );
}

function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Remove"
      title="Remove"
      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition-colors hover:border-red-600 hover:bg-red-600 hover:text-white"
    >
      <Trash2 className="h-3.5 w-3.5" />
    </button>
  );
}

function AddRowButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 w-fit cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-primary/45 bg-primary/[0.04] px-4 text-[13px] font-medium text-primary transition-colors hover:border-solid hover:border-primary hover:bg-primary hover:text-white"
    >
      <Plus className="h-4 w-4" />
      {label}
    </button>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-lg border border-black/[0.06] bg-[#FAFAF9] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-secondary/60">
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

const SOCIAL_ICONS: { match: RegExp; icon: IconType; name: string }[] = [
  { match: /facebook\.com|fb\.com/i, icon: RiFacebookFill, name: "Facebook" },
  { match: /instagram\.com/i, icon: RiInstagramLine, name: "Instagram" },
  { match: /linkedin\.com/i, icon: RiLinkedinFill, name: "LinkedIn" },
  { match: /(twitter|x)\.com/i, icon: RiTwitterXFill, name: "X" },
  { match: /youtube\.com|youtu\.be/i, icon: RiYoutubeFill, name: "YouTube" },
  { match: /tiktok\.com/i, icon: RiTiktokFill, name: "TikTok" },
  { match: /wa\.me|whatsapp/i, icon: RiWhatsappLine, name: "WhatsApp" },
];

function SocialIcon({ href }: { href?: string }) {
  const hit = SOCIAL_ICONS.find((s) => href && s.match.test(href));
  const Icon = hit?.icon;
  return (
    <span
      title={hit?.name ?? "Link"}
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1",
        hit ? "bg-secondary text-white ring-secondary" : "bg-white text-secondary/40 ring-black/10",
      )}
    >
      {Icon ? <Icon size={18} /> : <Link2 className="h-4 w-4" />}
    </span>
  );
}

/** Editable list of { label, href } rows. */
function LinkList({
  name,
  control,
  register,
  addLabel,
  social = false,
}: {
  name: LinkListName;
  control: Control<CommonForm>;
  register: UseFormRegister<CommonForm>;
  addLabel: string;
  // shows the detected platform icon in front of each row
  social?: boolean;
}) {
  const { fields, append, remove, move } = useFieldArray({ control, name });
  const values = useWatch({ control, name });

  return (
    <div className="flex flex-col gap-3">
      {fields.length > 0 && (
        <div
          className={cn(
            "hidden gap-3 px-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-secondary/45 md:grid",
            social ? "grid-cols-[40px_1fr_1.4fr_auto]" : "grid-cols-[1fr_1.4fr_auto]",
          )}
        >
          {social && <span />}
          <span>Label</span>
          <span>Link</span>
          <span className="w-[112px]" />
        </div>
      )}
      {fields.length === 0 && (
        <p className="rounded-xl border border-dashed border-black/10 bg-[#FAFAF9] px-4 py-6 text-center text-[13px] text-secondary/45">
          No links yet.
        </p>
      )}
      {fields.map((field, index) => (
        <div
          key={field.id}
          className={cn(
            "grid items-center gap-3 rounded-xl border border-black/[0.08] bg-[#FAFAF9] p-2.5 transition-colors hover:border-black/[0.16]",
            social
              ? "grid-cols-[40px_1fr] md:grid-cols-[40px_1fr_1.4fr_auto]"
              : "grid-cols-1 md:grid-cols-[1fr_1.4fr_auto]",
          )}
        >
          {social && <SocialIcon href={values?.[index]?.href} />}
          <Input
            {...register(`${name}.${index}.label` as const)}
            placeholder={social ? "Platform (e.g. LinkedIn)" : "Label"}
            aria-label="Label"
          />
          <Input
            {...register(`${name}.${index}.href` as const)}
            placeholder={social ? "https://linkedin.com/company/…" : "/contact-us or https://…"}
            aria-label="Link"
            className={social ? "col-span-2 md:col-span-1" : undefined}
          />
          <div className="flex items-center gap-1.5 md:w-[112px] md:justify-end">
            <MoveButtons index={index} total={fields.length} move={move} />
            <RemoveButton onClick={() => remove(index)} />
          </div>
        </div>
      ))}
      <AddRowButton label={addLabel} onClick={() => append({ label: "", href: "" })} />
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
    <div className="flex flex-col gap-2.5 border-l-2 border-primary/25 pl-4">
      <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-secondary/50">
        Dropdown links
      </span>
      {fields.length === 0 && (
        <p className="text-[12.5px] text-secondary/45">
          No dropdown. This item links directly to the URL above.
        </p>
      )}
      {fields.map((field, index) => (
        <div
          key={field.id}
          className="grid grid-cols-1 items-center gap-2 md:grid-cols-[1fr_1.4fr_auto]"
        >
          <Input
            {...register(`header.navItems.${navIndex}.subItems.${index}.label` as const)}
            placeholder="Label"
            aria-label="Dropdown label"
          />
          <Input
            {...register(`header.navItems.${navIndex}.subItems.${index}.href` as const)}
            placeholder="Link"
            aria-label="Dropdown link"
          />
          <div className="flex items-center gap-1.5">
            <MoveButtons index={index} total={fields.length} move={move} />
            <RemoveButton onClick={() => remove(index)} />
          </div>
        </div>
      ))}
      <AddRowButton label="Add dropdown link" onClick={() => append({ label: "", href: "" })} />
    </div>
  );
}

/* ---------- page ---------- */

export default function HeaderFooterPage() {
  const { register, handleSubmit, control, reset, getValues } = useForm<CommonForm>();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDefault, setIsDefault] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("header");

  const navItems = useFieldArray({ control, name: "header.navItems" });
  const menuItems = useFieldArray({ control, name: "header.menuItems" });
  const { isDirty, markClean, changes } = useUnsavedChanges(control, getValues);
  const dirtySections = new Set(changes.map((c) => c.section));
  const socialLinks = useWatch({ control, name: "socialLinks" });

  const fetchData = async () => {
    try {
      const res = await fetch("/api/admin/common");
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType?.includes("application/json")) {
        toast.error("Failed to load header & footer");
        return false;
      }
      const { data, isDefault } = await res.json();
      reset({
        header: data.header,
        footer: data.footer,
        socialLinks: data.socialLinks,
      });
      return Boolean(isDefault);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load header & footer");
    }
    return false;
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
        markClean();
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
    fetchData().then((usingDefaults) => {
      setIsDefault(usingDefaults);
      setIsLoading(false);
      markClean();
    });
    // load once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <AdminTabs<Tab>
        active={activeTab}
        onChange={setActiveTab}
        tabs={[
          { key: "header", label: "Header", dirty: dirtySections.has("Header") },
          { key: "footer", label: "Footer", dirty: dirtySections.has("Footer") },
          {
            key: "social",
            label: "Social Links",
            count: isLoading ? undefined : (socialLinks?.length ?? 0),
            dirty: dirtySections.has("Social Links"),
          },
        ]}
      />

      <AdminLoadable loading={isLoading}>
        <form className="mt-4 flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
          {isDefault && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">
              These are the website&apos;s current header and footer values. They haven&apos;t
              been saved here yet. Click <b>Save Changes</b> to start managing them from this
              page.
            </div>
          )}

          {/* Tabs only hide their panel: every field stays mounted, so all of it is saved. */}

          {/* ================= HEADER ================= */}
          <div role="tabpanel" hidden={activeTab !== "header"} className="flex flex-col gap-5">
            <AdminItemContainer defaultOpen>
              <Label main>Logo</Label>
              <AdminSectionBody>
                <AdminFieldGrid>
                  <AdminField label="Header logo" hint="SVG or transparent PNG works best.">
                    <Controller
                      name="header.logo"
                      control={control}
                      render={({ field }) => (
                        <ImageUploader isLogo value={field.value} onChange={field.onChange} />
                      )}
                    />
                  </AdminField>
                  <AdminField label="Logo alt text">
                    <Input {...register("header.logoAlt")} placeholder="ABM Logo" />
                  </AdminField>
                </AdminFieldGrid>
              </AdminSectionBody>
            </AdminItemContainer>

            <AdminItemContainer defaultOpen>
              <Label main>Main Navigation</Label>
              <AdminSectionBody>
                <Note>
                  Shown in the desktop header bar and at the top of the mobile menu. Leave the
                  link empty for items that open a dropdown.
                </Note>
                <AdminRepeater
                  title="Menu items"
                  count={navItems.fields.length}
                  addLabel="Add menu item"
                  cols={2}
                  onAdd={() => navItems.append({ label: "", href: "", subItems: [] })}
                >
                  {navItems.fields.map((field, index) => (
                    <AdminRepeaterItem
                      key={field.id}
                      index={index}
                      label="Menu item"
                      onRemove={() => navItems.remove(index)}
                      actions={
                        <MoveButtons
                          index={index}
                          total={navItems.fields.length}
                          move={navItems.move}
                        />
                      }
                    >
                      <AdminFieldGrid>
                        <AdminField label="Label">
                          <Input
                            {...register(`header.navItems.${index}.label` as const)}
                            placeholder="PROJECTS"
                          />
                        </AdminField>
                        <AdminField label="Link">
                          <Input
                            {...register(`header.navItems.${index}.href` as const)}
                            placeholder="Empty if it has a dropdown"
                          />
                        </AdminField>
                      </AdminFieldGrid>
                      <NavSubItems navIndex={index} control={control} register={register} />
                    </AdminRepeaterItem>
                  ))}
                </AdminRepeater>
              </AdminSectionBody>
            </AdminItemContainer>

            <AdminItemContainer>
              <Label main>Fullscreen Menu</Label>
              <AdminSectionBody>
                <Note>
                  Shown in the fullscreen menu (hamburger button) on desktop, with the image
                  displayed on hover. Also listed at the end of the mobile menu.
                </Note>
                <AdminRepeater
                  title="Menu links"
                  count={menuItems.fields.length}
                  addLabel="Add link"
                  cols={3}
                  onAdd={() =>
                    menuItems.append({ label: "", href: "", image: "", imageAlt: "" })
                  }
                >
                  {menuItems.fields.map((field, index) => (
                    <AdminRepeaterItem
                      key={field.id}
                      index={index}
                      label="Link"
                      onRemove={() => menuItems.remove(index)}
                      actions={
                        <MoveButtons
                          index={index}
                          total={menuItems.fields.length}
                          move={menuItems.move}
                        />
                      }
                    >
                      <AdminField label="Label">
                        <Input
                          {...register(`header.menuItems.${index}.label` as const)}
                          placeholder="Label"
                        />
                      </AdminField>
                      <AdminField label="Link">
                        <Input
                          {...register(`header.menuItems.${index}.href` as const)}
                          placeholder="/projects"
                        />
                      </AdminField>
                      <AdminField label="Hover image">
                        <Controller
                          name={`header.menuItems.${index}.image` as const}
                          control={control}
                          render={({ field }) => (
                            <ImageUploader value={field.value} onChange={field.onChange} />
                          )}
                        />
                      </AdminField>
                      <AdminField label="Image alt text">
                        <Input
                          {...register(`header.menuItems.${index}.imageAlt` as const)}
                          placeholder="Image alt text"
                        />
                      </AdminField>
                    </AdminRepeaterItem>
                  ))}
                </AdminRepeater>
              </AdminSectionBody>
            </AdminItemContainer>
          </div>

          {/* ================= FOOTER ================= */}
          <div role="tabpanel" hidden={activeTab !== "footer"} className="flex flex-col gap-5">
            <AdminItemContainer defaultOpen>
              <Label main>Logo &amp; Contact Details</Label>
              <AdminSectionBody>
                <AdminFieldGrid>
                  <AdminField label="Footer logo" hint="SVG or transparent PNG works best.">
                    <Controller
                      name="footer.logo"
                      control={control}
                      render={({ field }) => (
                        <ImageUploader isLogo value={field.value} onChange={field.onChange} />
                      )}
                    />
                  </AdminField>
                  <AdminField label="Logo alt text">
                    <Input {...register("footer.logoAlt")} placeholder="ABM Logo" />
                  </AdminField>
                </AdminFieldGrid>
                <AdminSubsection title="Contact">
                  <AdminFieldGrid>
                    <AdminField label="Address">
                      <Textarea {...register("footer.address.value")} placeholder="Address" />
                    </AdminField>
                    <AdminField label="Address map link">
                      <Input
                        {...register("footer.address.link")}
                        placeholder="https://maps.app.goo.gl/…"
                      />
                    </AdminField>
                    <AdminField label="Phone" hint="The tap-to-call link is created automatically.">
                      <Input {...register("footer.phone")} placeholder="+971 4 3439444" />
                    </AdminField>
                    <AdminField label="Email" hint="The email link is created automatically.">
                      <Input {...register("footer.email")} placeholder="name@abmgroup.ae" />
                    </AdminField>
                  </AdminFieldGrid>
                </AdminSubsection>
              </AdminSectionBody>
            </AdminItemContainer>

            <AdminItemContainer defaultOpen>
              <Label main>Navigation Links</Label>
              <AdminSectionBody>
                <LinkList
                  name="footer.navLinks"
                  control={control}
                  register={register}
                  addLabel="Add link"
                />
              </AdminSectionBody>
            </AdminItemContainer>

            <AdminItemContainer>
              <Label main>Legal Links</Label>
              <AdminSectionBody>
                <LinkList
                  name="footer.legalLinks"
                  control={control}
                  register={register}
                  addLabel="Add legal link"
                />
              </AdminSectionBody>
            </AdminItemContainer>
          </div>

          {/* ================= SOCIAL ================= */}
          <div role="tabpanel" hidden={activeTab !== "social"} className="flex flex-col gap-5">
            <AdminItemContainer defaultOpen>
              <Label main>Social Links</Label>
              <AdminSectionBody>
                <Note>
                  Shown in the footer and in the header&apos;s fullscreen and mobile menus. The
                  platform icon is detected from the link.
                </Note>
                <LinkList
                  name="socialLinks"
                  control={control}
                  register={register}
                  addLabel="Add social link"
                  social
                />
              </AdminSectionBody>
            </AdminItemContainer>
          </div>

          <AdminPageActions isDirty={isDirty} changes={changes}>
            <AdminSubmitButton saving={isSaving} />
          </AdminPageActions>
        </form>
      </AdminLoadable>
    </>
  );
}
