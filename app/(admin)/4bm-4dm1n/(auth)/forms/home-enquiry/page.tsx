"use client";

import { Building2, Mail, Tag } from "lucide-react";
import EnquiryInbox, { type EnquiryInboxConfig } from "@/app/components/admin/Enquiries/EnquiryInbox";

interface Enquiry {
  _id: string;
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

const name = (r: Enquiry) => [r.firstName, r.lastName].filter(Boolean).join(" ");

const config: EnquiryInboxConfig<Enquiry> = {
  api: "/api/admin/forms/home-enquiries",
  noun: { one: "enquiry", many: "enquiries" },
  name,
  email: (r) => r.email,
  columns: [
    { label: "Company", value: (r) => r.company },
    { label: "Subject", value: (r) => r.subject, pill: true },
  ],
  details: [
    { label: "Email", icon: Mail, value: (r) => r.email, href: (r) => `mailto:${r.email}` },
    { label: "Company", icon: Building2, value: (r) => r.company },
    { label: "Subject", icon: Tag, value: (r) => r.subject, wide: true },
  ],
  message: (r) => r.message,
  csv: [
    { label: "Name", value: name },
    { label: "Company", value: (r) => r.company },
    { label: "Email", value: (r) => r.email },
    { label: "Subject", value: (r) => r.subject },
    { label: "Message", value: (r) => r.message },
  ],
  fileName: "home-enquiries",
};

export default function HomeEnquiryPage() {
  return <EnquiryInbox config={config} />;
}
