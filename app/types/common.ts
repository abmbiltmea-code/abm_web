// Shared header/footer content, managed from Admin → Header & Footer.

export interface LinkItem {
  label: string;
  href: string;
}

export interface NavItem {
  label: string;
  href?: string;
  subItems?: LinkItem[];
}

export interface MenuItem {
  label: string;
  href: string;
  image: string;
  imageAlt?: string;
}

export interface HeaderData {
  logo: string;
  logoAlt: string;
  /** Main navigation: desktop header bar + top of the mobile menu. */
  navItems: NavItem[];
  /** Fullscreen menu links (desktop overlay, appended to the mobile menu). */
  menuItems: MenuItem[];
}

export interface FooterData {
  logo: string;
  logoAlt: string;
  address: { value: string; link: string };
  phone: string;
  email: string;
  navLinks: LinkItem[];
  legalLinks: LinkItem[];
}

export interface CommonData {
  header: HeaderData;
  footer: FooterData;
  /** Used in the footer and in the header's fullscreen/mobile menu. */
  socialLinks: LinkItem[];
}
