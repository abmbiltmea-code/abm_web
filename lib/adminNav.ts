import {
  BriefcaseBusiness,
  Building2,
  FolderKanban,
  GalleryVerticalEnd,
  Handshake,
  Home,
  Inbox,
  Info,
  Layers,
  LayoutDashboard,
  Newspaper,
  PanelsTopLeft,
  Phone,
  Route,
  Settings,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

export const ADMIN_BASE = "/4bm-4dm1n";

export interface AdminNavChild {
  name: string;
  href: string;
  description?: string;
}

export interface AdminNavEntry {
  // group heading rendered above this entry
  group?: string;
  name: string;
  href: string;
  icon: LucideIcon;
  description?: string;
  // only the exact href marks it active (dashboard)
  exact?: boolean;
  children?: AdminNavChild[];
  // first URL segment after ADMIN_BASE that this entry owns (breadcrumbs/header)
  segment?: string;
  // singular noun for "New X" / "Edit X" crumbs
  singular?: string;
  // matching public page for the header's "View on website" link
  site?: string;
}

// Single source for the sidebar, the page header breadcrumbs and the CMS search.
export const ADMIN_NAV: AdminNavEntry[] = [
  {
    name: "Dashboard",
    href: ADMIN_BASE,
    icon: LayoutDashboard,
    description: "Admin overview",
    exact: true,
  },
  {
    group: "Global",
    name: "Header & Footer",
    href: `${ADMIN_BASE}/common`,
    icon: PanelsTopLeft,
    description: "Navigation, footer and shared content",
    segment: "common",
  },
  {
    group: "Pages",
    name: "Home",
    href: `${ADMIN_BASE}/home`,
    icon: Home,
    description: "Edit the home page sections",
    segment: "home",
    site: "/",
  },
  {
    name: "About",
    href: `${ADMIN_BASE}/about`,
    icon: Info,
    description: "Edit the about page",
    segment: "about",
    site: "/about",
  },
  {
    name: "Team",
    href: `${ADMIN_BASE}/team`,
    icon: Users,
    description: "Leadership and team members",
    segment: "team",
    site: "/about/leadership",
  },
  {
    name: "Sectors",
    href: `${ADMIN_BASE}/sectors`,
    icon: Building2,
    description: "Sectors page and sector list",
    segment: "sectors",
    singular: "Sector",
    site: "/sectors",
  },
  {
    name: "Projects",
    href: `${ADMIN_BASE}/projects`,
    icon: FolderKanban,
    description: "Projects page, locations, statuses and items",
    segment: "projects",
    singular: "Project",
    site: "/projects",
  },
  {
    name: "Careers",
    href: `${ADMIN_BASE}/careers`,
    icon: BriefcaseBusiness,
    description: "Careers page and job openings",
    segment: "careers",
    singular: "Job",
    site: "/careers",
  },
  {
    name: "Contact",
    href: `${ADMIN_BASE}/contact`,
    icon: Phone,
    description: "Edit the contact page",
    segment: "contact",
    site: "/contact-us",
  },
  {
    group: "Content",
    name: "News",
    href: `${ADMIN_BASE}/news`,
    icon: Newspaper,
    description: "News page, categories and articles",
    segment: "news",
    singular: "Article",
    site: "/news-and-media",
  },
  {
    name: "Divisions",
    href: `${ADMIN_BASE}/divisions`,
    icon: Layers,
    description: "Divisions (services) and their pages",
    segment: "divisions",
    singular: "Division",
  },
  {
    name: "Gallery",
    href: `${ADMIN_BASE}/gallery`,
    icon: GalleryVerticalEnd,
    description: "Gallery page, categories and albums",
    segment: "gallery",
    singular: "Album",
    site: "/gallery",
  },
  {
    name: "Certifications",
    href: `${ADMIN_BASE}/certifications`,
    icon: ShieldCheck,
    description: "Certifications and accreditations",
    segment: "certifications",
    site: "/certifications-and-accreditations",
  },
  {
    name: "Clients",
    href: `${ADMIN_BASE}/clients`,
    icon: Handshake,
    description: "Clients page and logos",
    segment: "clients",
    site: "/clients",
  },
  {
    name: "How We Work",
    href: `${ADMIN_BASE}/how-we-work`,
    icon: Route,
    description: "How we work page",
    segment: "how-we-work",
    site: "/how-we-work",
  },
  {
    group: "Submissions",
    name: "Enquiries",
    href: `${ADMIN_BASE}/forms/home-enquiry`,
    icon: Inbox,
    description: "Form submissions",
    segment: "forms",
    children: [
      {
        name: "Home Enquiries",
        href: `${ADMIN_BASE}/forms/home-enquiry`,
        description: "Enquiries from the home page form",
      },
      {
        name: "Contact Enquiries",
        href: `${ADMIN_BASE}/forms/contact-enquiry`,
        description: "Enquiries from the contact form",
      },
      {
        name: "Career Applications",
        href: `${ADMIN_BASE}/forms/career-enquiry`,
        description: "Job applications received",
      },
    ],
  },
  {
    group: "System",
    name: "Settings",
    href: `${ADMIN_BASE}/settings`,
    icon: Settings,
    description: "Notification emails and password",
    segment: "settings",
  },
];

export const findNavBySegment = (segment: string | undefined) =>
  segment ? ADMIN_NAV.find((entry) => entry.segment === segment) : undefined;
