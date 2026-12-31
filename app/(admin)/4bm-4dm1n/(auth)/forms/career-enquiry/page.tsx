"use client";

import { Briefcase, Download, ExternalLink, FileText, Mail, MapPin, Phone } from "lucide-react";
import EnquiryInbox, { type EnquiryInboxConfig } from "@/app/components/admin/Enquiries/EnquiryInbox";

interface Application {
  _id: string;
  firstName: string;
  secondName: string;
  phoneNumber: string;
  email: string;
  currentLocation: string;
  appliedFor: string;
  otherPosition?: string;
  /** Older "Other" applications stored a department instead. */
  department?: string;
  message: string;
  cvUrl: string;
  cvFileName: string;
  createdAt: string;
}

// Dropbox shared links: dl=0 previews in the browser, dl=1 downloads
const withDl = (url: string, dl: 0 | 1) =>
  /[?&]dl=[01]/.test(url)
    ? url.replace(/([?&]dl=)[01]/, `$1${dl}`)
    : `${url}${url.includes("?") ? "&" : "?"}dl=${dl}`;

const name = (r: Application) => [r.firstName, r.secondName].filter(Boolean).join(" ");

const otherPosition = (r: Application) => r.otherPosition || r.department || "";

const appliedFor = (r: Application) =>
  otherPosition(r) ? `${r.appliedFor} (${otherPosition(r)})` : r.appliedFor;

const config: EnquiryInboxConfig<Application> = {
  api: "/api/admin/forms/career-applications",
  noun: { one: "application", many: "applications" },
  name,
  email: (r) => r.email,
  columns: [
    { label: "Applied For", value: appliedFor, pill: true },
    { label: "Phone", value: (r) => r.phoneNumber, className: "whitespace-nowrap" },
    { label: "Location", value: (r) => r.currentLocation },
  ],
  details: [
    { label: "Email", icon: Mail, value: (r) => r.email, href: (r) => `mailto:${r.email}` },
    {
      label: "Phone",
      icon: Phone,
      value: (r) => r.phoneNumber,
      href: (r) => `tel:${r.phoneNumber.replace(/[^\d+]/g, "")}`,
    },
    { label: "Applied For", icon: Briefcase, value: appliedFor },
    { label: "Current Location", icon: MapPin, value: (r) => r.currentLocation },
  ],
  message: (r) => r.message,
  extra: (r) =>
    r.cvUrl ? (
      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary/45">CV / Resume</p>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.07] bg-[#FAFAF9] p-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FileText className="h-4 w-4" />
            </span>
            <span className="truncate text-[13.5px] font-medium text-secondary">{r.cvFileName || "CV"}</span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={withDl(r.cvUrl, 0)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 items-center gap-1.5 rounded-full border border-black/15 bg-white px-3.5 text-[12.5px] font-medium text-secondary transition-colors hover:bg-[#f5f5f5]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open
            </a>
            <a
              href={withDl(r.cvUrl, 1)}
              download={r.cvFileName}
              className="flex h-9 items-center gap-1.5 rounded-full bg-primary px-3.5 text-[12.5px] font-medium text-white transition-colors hover:bg-[#c8161e]"
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </a>
          </div>
        </div>
      </div>
    ) : (
      <p className="text-[12.5px] text-secondary/50">No CV attached.</p>
    ),
  csv: [
    { label: "Name", value: name },
    { label: "Email", value: (r) => r.email },
    { label: "Phone", value: (r) => r.phoneNumber },
    { label: "Location", value: (r) => r.currentLocation },
    { label: "Applied For", value: (r) => r.appliedFor },
    { label: "Desired Position", value: otherPosition },
    { label: "Message", value: (r) => r.message },
    { label: "CV", value: (r) => r.cvUrl },
  ],
  fileName: "career-applications",
};

export default function CareerApplicationPage() {
  return <EnquiryInbox config={config} />;
}
