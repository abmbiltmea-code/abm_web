"use client";

import { Mail, Phone } from "lucide-react";
import EnquiryInbox, { type EnquiryInboxConfig } from "@/app/components/admin/Enquiries/EnquiryInbox";

interface Enquiry {
  _id: string;
  firstName: string;
  secondName: string;
  email: string;
  contactNo: string;
  message: string;
  createdAt: string;
}

const name = (r: Enquiry) => [r.firstName, r.secondName].filter(Boolean).join(" ");

const config: EnquiryInboxConfig<Enquiry> = {
  api: "/api/admin/forms/contact-enquiries",
  noun: { one: "enquiry", many: "enquiries" },
  name,
  email: (r) => r.email,
  columns: [{ label: "Contact No", value: (r) => r.contactNo, className: "whitespace-nowrap" }],
  details: [
    { label: "Email", icon: Mail, value: (r) => r.email, href: (r) => `mailto:${r.email}` },
    {
      label: "Contact No",
      icon: Phone,
      value: (r) => r.contactNo,
      href: (r) => `tel:${r.contactNo.replace(/[^\d+]/g, "")}`,
    },
  ],
  message: (r) => r.message,
  csv: [
    { label: "Name", value: name },
    { label: "Email", value: (r) => r.email },
    { label: "Contact No", value: (r) => r.contactNo },
    { label: "Message", value: (r) => r.message },
  ],
  fileName: "contact-enquiries",
};

export default function ContactEnquiryPage() {
  return <EnquiryInbox config={config} />;
}
