"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  BriefcaseBusiness,
  Code2,
  Eye,
  EyeOff,
  Home,
  KeyRound,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import AdminLoadable from "@/app/components/admin/common/AdminLoadable";
import AdminPageActions from "@/app/components/admin/common/AdminPageActions";
import AdminSubmitButton from "@/app/components/admin/common/AdminSubmitButton";
import { useUnsavedChanges } from "@/app/components/admin/common/useUnsavedChanges";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface SettingsForm {
  emails: { toEmailContact: string; toEmailCareer: string; toEmailHome: string };
  scripts: { headerScript: string; bodyScript: string };
}

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// one address, or several separated by commas
const validateEmails = (value: string) => {
  const list = value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
  if (list.length === 0) return true;
  return list.every((v) => EMAIL_RE.test(v)) || "Enter valid email addresses, separated by commas";
};

const MIN_PASSWORD = 8;

/* ---------- layout pieces ---------- */

function SettingsCard({
  icon: Icon,
  title,
  description,
  children,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "flex flex-col rounded-2xl border border-black/[0.08] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_30px_-16px_rgba(0,0,0,0.14)]",
        className,
      )}
    >
      <header className="flex items-start gap-4 border-b border-black/[0.07] px-6 py-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#3d3d3d] to-[#1c1c1c] text-white shadow-[0_8px_18px_-10px_rgba(0,0,0,0.6)]">
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="font-tasa text-[17px] font-semibold leading-tight text-secondary">
            {title}
          </h2>
          <p className="text-[13px] leading-snug text-secondary/55">{description}</p>
        </div>
      </header>
      <div className="flex flex-1 flex-col gap-5 p-6">{children}</div>
    </section>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p data-form-error className="text-[12px] text-red-600">
      {message}
    </p>
  );
}

function EmailField({
  icon: Icon,
  label,
  hint,
  error,
  children,
}: {
  icon: LucideIcon;
  label: string;
  hint: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[36px_1fr] gap-x-3 gap-y-2">
      <span className="row-span-2 mt-0.5 flex h-9 w-9 items-center justify-center rounded-lg bg-[#F4F4F2] text-secondary/60 ring-1 ring-black/[0.06]">
        <Icon className="h-4 w-4" />
      </span>
      <div className="flex flex-col gap-0.5">
        <span className="text-[14px] font-medium text-secondary/85">{label}</span>
        <span className="text-[12px] text-secondary/50">{hint}</span>
      </div>
      <div className="col-start-2 flex flex-col gap-1.5">
        {children}
        <FieldError message={error} />
      </div>
    </div>
  );
}

function PasswordInput({
  show,
  onToggle,
  ...props
}: React.ComponentProps<typeof Input> & { show: boolean; onToggle: () => void }) {
  return (
    <div className="relative">
      <Input {...props} type={show ? "text" : "password"} className="pr-11" />
      <button
        type="button"
        onClick={onToggle}
        aria-label={show ? "Hide password" : "Show password"}
        title={show ? "Hide password" : "Show password"}
        className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-secondary/50 transition-colors hover:bg-black/[0.05] hover:text-secondary"
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

/* ---------- page ---------- */

export default function SettingsPage() {
  const {
    register,
    handleSubmit,
    control,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SettingsForm>({
    defaultValues: {
      emails: { toEmailContact: "", toEmailCareer: "", toEmailHome: "" },
      scripts: { headerScript: "", bodyScript: "" },
    },
  });
  const { isDirty, markClean, changes } = useUnsavedChanges(control, getValues);
  const [isPageLoading, setIsPageLoading] = useState(true);

  const passwordForm = useForm<PasswordForm>({
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const [showPassword, setShowPassword] = useState({
    current: false,
    next: false,
    confirm: false,
  });

  const load = async (): Promise<SettingsForm | null> => {
    try {
      const [emailsRes, tagsRes] = await Promise.all([
        fetch("/api/admin/emails"),
        fetch("/api/admin/tags"),
      ]);
      const [emails, tags] = await Promise.all([emailsRes.json(), tagsRes.json()]);
      if (!emailsRes.ok) toast.error(emails.message ?? "Failed to load emails");
      if (!tagsRes.ok) toast.error(tags.message ?? "Failed to load scripts");
      return {
        emails: {
          toEmailContact: emails.data?.toEmailContact ?? "",
          toEmailCareer: emails.data?.toEmailCareer ?? "",
          toEmailHome: emails.data?.toEmailHome ?? "",
        },
        scripts: {
          headerScript: tags.tag?.headerScript ?? "",
          bodyScript: tags.tag?.bodyScript ?? "",
        },
      };
    } catch (error) {
      console.error(error);
      toast.error("Failed to load settings");
      return null;
    }
  };

  useEffect(() => {
    load().then((values) => {
      if (values) reset(values);
      setIsPageLoading(false);
      markClean();
    });
    // load once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Emails and scripts are stored by separate endpoints; Save Changes updates both.
  const onSubmit = async (data: SettingsForm) => {
    try {
      const [emailsRes, tagsRes] = await Promise.all([
        fetch("/api/admin/emails", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            toEmailContact: data.emails.toEmailContact.trim(),
            toEmailCareer: data.emails.toEmailCareer.trim(),
            toEmailHome: data.emails.toEmailHome.trim(),
          }),
        }),
        fetch("/api/admin/tags", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data.scripts),
        }),
      ]);
      if (emailsRes.ok && tagsRes.ok) {
        toast.success("Settings saved");
        markClean();
      } else {
        const failed = !emailsRes.ok ? emailsRes : tagsRes;
        const body = await failed.json().catch(() => ({}));
        toast.error(body.message ?? "Some settings could not be saved");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    }
  };

  const onChangePassword = async (data: PasswordForm) => {
    try {
      const res = await fetch("/api/admin/settings/check-password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
        }),
      });
      const body = await res.json();
      if (res.ok && body.success) {
        toast.success(body.message ?? "Password changed");
        passwordForm.reset();
      } else if (res.status === 401) {
        passwordForm.setError("currentPassword", {
          message: body.message ?? "Current password is incorrect",
        });
      } else {
        toast.error(body.message ?? "Could not change the password");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    }
  };

  const pwErrors = passwordForm.formState.errors;
  const pwSubmitting = passwordForm.formState.isSubmitting;

  return (
    <AdminLoadable loading={isPageLoading}>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <form
          id="settings-form"
          onSubmit={handleSubmit(onSubmit)}
          className="contents"
          noValidate
        >
          <SettingsCard
            icon={Mail}
            title="Notification emails"
            description="Where website form submissions are delivered. Separate several addresses with commas."
          >
            <EmailField
              icon={Phone}
              label="Contact enquiries"
              hint="Contact Us page form"
              error={errors.emails?.toEmailContact?.message}
            >
              <Input
                type="text"
                inputMode="email"
                placeholder="info@abmgroup.ae"
                {...register("emails.toEmailContact", { validate: validateEmails })}
              />
            </EmailField>
            <EmailField
              icon={BriefcaseBusiness}
              label="Career applications"
              hint="Job application form"
              error={errors.emails?.toEmailCareer?.message}
            >
              <Input
                type="text"
                inputMode="email"
                placeholder="careers@abmgroup.ae"
                {...register("emails.toEmailCareer", { validate: validateEmails })}
              />
            </EmailField>
            <EmailField
              icon={Home}
              label="Home enquiries"
              hint="Home page enquiry form"
              error={errors.emails?.toEmailHome?.message}
            >
              <Input
                type="text"
                inputMode="email"
                placeholder="info@abmgroup.ae"
                {...register("emails.toEmailHome", { validate: validateEmails })}
              />
            </EmailField>
          </SettingsCard>

          <SettingsCard
            icon={Code2}
            title="Tracking & verification scripts"
            description="Analytics, Tag Manager and site-verification snippets added to every public page."
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[14px] font-medium text-secondary/85">Head script</span>
                <code className="rounded bg-black/[0.04] px-1.5 py-0.5 text-[11px] text-secondary/60">
                  &lt;head&gt;
                </code>
              </div>
              <Textarea
                {...register("scripts.headerScript")}
                spellCheck={false}
                placeholder="<!-- Google tag (gtag.js) -->"
                className="min-h-[150px] font-mono text-[12.5px] leading-relaxed"
              />
              <p className="text-[12px] text-secondary/50">
                Paste snippets as provided. Supports &lt;script&gt;, &lt;noscript&gt;,
                &lt;meta&gt;, &lt;link&gt; and &lt;style&gt; tags.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[14px] font-medium text-secondary/85">Body script</span>
                <code className="rounded bg-black/[0.04] px-1.5 py-0.5 text-[11px] text-secondary/60">
                  after &lt;body&gt;
                </code>
              </div>
              <Textarea
                {...register("scripts.bodyScript")}
                spellCheck={false}
                placeholder="<!-- Google Tag Manager (noscript) -->"
                className="min-h-[110px] font-mono text-[12.5px] leading-relaxed"
              />
              <p className="text-[12px] text-secondary/50">
                Added right after the opening &lt;body&gt; tag (e.g. the Tag Manager
                &lt;noscript&gt; snippet).
              </p>
            </div>
          </SettingsCard>

          <AdminPageActions isDirty={isDirty} changes={changes}>
            <AdminSubmitButton saving={isSubmitting} />
          </AdminPageActions>
        </form>

        <SettingsCard
          icon={ShieldCheck}
          title="Security"
          description="Change the admin console password. You'll stay signed in on this device."
          className="xl:col-span-2"
        >
          <form
            onSubmit={passwordForm.handleSubmit(onChangePassword)}
            className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-start"
            noValidate
          >
            <div className="flex flex-col gap-2">
              <span className="text-[14px] font-medium text-secondary/85">Current password</span>
              <PasswordInput
                autoComplete="current-password"
                show={showPassword.current}
                onToggle={() => setShowPassword((s) => ({ ...s, current: !s.current }))}
                {...passwordForm.register("currentPassword", {
                  required: "Enter your current password",
                })}
              />
              <FieldError message={pwErrors.currentPassword?.message} />
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-[14px] font-medium text-secondary/85">New password</span>
              <PasswordInput
                autoComplete="new-password"
                show={showPassword.next}
                onToggle={() => setShowPassword((s) => ({ ...s, next: !s.next }))}
                {...passwordForm.register("newPassword", {
                  required: "Enter a new password",
                  minLength: {
                    value: MIN_PASSWORD,
                    message: `Use at least ${MIN_PASSWORD} characters`,
                  },
                  validate: (value, all) =>
                    value !== all.currentPassword || "Choose a different password",
                })}
              />
              <FieldError message={pwErrors.newPassword?.message} />
              {!pwErrors.newPassword && (
                <p className="text-[12px] text-secondary/50">
                  At least {MIN_PASSWORD} characters.
                </p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-[14px] font-medium text-secondary/85">Confirm new password</span>
              <PasswordInput
                autoComplete="new-password"
                show={showPassword.confirm}
                onToggle={() => setShowPassword((s) => ({ ...s, confirm: !s.confirm }))}
                {...passwordForm.register("confirmPassword", {
                  required: "Repeat the new password",
                  validate: (value, all) =>
                    value === all.newPassword || "Passwords don't match",
                })}
              />
              <FieldError message={pwErrors.confirmPassword?.message} />
            </div>
            <button
              type="submit"
              disabled={pwSubmitting}
              className="flex h-10 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-secondary px-5 text-[13.5px] font-medium text-white shadow-[0_8px_20px_-12px_rgba(0,0,0,0.7)] transition-colors hover:bg-[#1f1f1f] disabled:cursor-wait disabled:opacity-70 lg:mt-[26px]"
            >
              {pwSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              Update password
            </button>
          </form>
        </SettingsCard>
      </div>
    </AdminLoadable>
  );
}
