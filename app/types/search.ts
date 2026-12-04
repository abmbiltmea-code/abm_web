export type AdminSearchItemType =
  | "Page"
  | "Form"
  | "News"
  | "Project"
  | "Sector"
  | "Division"
  | "Job"
  | "Gallery";

export interface AdminSearchItem {
  title: string;
  description: string;
  type: AdminSearchItemType;
  // CMS editor URL
  href: string;
  // extra matchable text (slug, category, etc.)
  keywords?: string;
  // item is hidden on the website
  isHidden?: boolean;
}
