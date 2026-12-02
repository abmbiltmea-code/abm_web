import type { CommonData } from "@/app/types/common";

/**
 * Default header/footer content.
 *
 * The live values are managed in Admin → Header & Footer (Common model).
 * These defaults are only used until that page is saved for the first time:
 * the site falls back to them, and the admin form is pre-filled with them.
 */
export const COMMON_DEFAULTS: CommonData = {
  header: {
    logo: "/assets/images/logos/header-logo.png",
    logoAlt: "ABM Logo",
    navItems: [
      {
        label: "ABOUT",
        subItems: [
          { label: "Company Overview", href: "/about" },
          { label: "Leadership", href: "/about/leadership" },
        ],
      },
      { label: "OUR SECTORS", href: "/sectors" },
      {
        label: "OUR DIVISIONS",
        subItems: [
          { label: "Construction Division", href: "/division/construction-division" },
          { label: "Design & Build", href: "/division/design-and-build-division" },
          { label: "Value Engineering", href: "/division/value-engineering-division" },
        ],
      },
      { label: "PROJECTS", href: "/projects" },
      { label: "CLIENTS", href: "/clients" },
      { label: "HOW WE WORK", href: "/how-we-work" },
      { label: "GALLERY", href: "/gallery" },
    ],
    menuItems: [
      {
        label: "Certifications & Accreditations",
        href: "/certifications-and-accreditations",
        image: "/assets/images/header/certifications.jpg",
        imageAlt: "Certifications & Accreditations",
      },
      {
        label: "Careers",
        href: "/careers",
        image: "/assets/images/header/careers.jpg",
        imageAlt: "Careers",
      },
      {
        label: "News & Media",
        href: "/news-and-media",
        image: "/assets/images/header/news-and-media.jpg",
        imageAlt: "News & Media",
      },
      {
        label: "Contact Us",
        href: "/contact-us",
        image: "/assets/images/header/contact-us.jpg",
        imageAlt: "Contact Us",
      },
    ],
  },

  footer: {
    logo: "/assets/images/logos/header-logo.png",
    logoAlt: "ABM Logo",
    address: {
      value:
        "P.O. Box 2393, Al Addiyar Building, Ground Floor, Sheikh Zayed Road, Dubai, U.A.E.",
      link: "https://maps.app.goo.gl/5tCAML4NaT5EDX4Y6",
    },
    phone: "+971 4 3439444",
    email: "abmbilt@abmgroup.ae",
    navLinks: [
      { label: "HOME", href: "/" },
      { label: "CERTIFICATIONS", href: "/certifications-and-accreditations" },
      { label: "HOW WE WORK", href: "/how-we-work" },
      { label: "ABOUT", href: "/about" },
      { label: "CLIENTS", href: "/clients" },
      { label: "CAREERS", href: "/careers" },
      { label: "OUR DIVISIONS", href: "/#divisions" },
      { label: "NEWS & MEDIA", href: "/news-and-media" },
      { label: "GALLERY", href: "/gallery" },
      { label: "PROJECTS", href: "/projects" },
      { label: "CONTACT US", href: "/contact-us" },
    ],
    legalLinks: [
      { label: "Terms & conditions", href: "#" },
      { label: "Privacy Policy", href: "#" },
    ],
  },

  socialLinks: [
    { label: "LINKEDIN", href: "#" },
    { label: "FACEBOOK", href: "#" },
    { label: "INSTAGRAM", href: "#" },
  ],
};
