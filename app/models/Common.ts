import mongoose from "mongoose";

const linkSchema = {
  label: { type: String },
  href: { type: String },
};

// Singleton document holding site-wide header/footer content.
const commonSchema = new mongoose.Schema({
  header: {
    logo: { type: String },
    logoAlt: { type: String },
    navItems: {
      type: [
        {
          label: { type: String },
          href: { type: String },
          subItems: { type: [linkSchema], default: [] },
        },
      ],
      default: [],
    },
    menuItems: {
      type: [
        {
          label: { type: String },
          href: { type: String },
          image: { type: String },
          imageAlt: { type: String },
        },
      ],
      default: [],
    },
  },
  footer: {
    logo: { type: String },
    logoAlt: { type: String },
    address: {
      value: { type: String },
      link: { type: String },
    },
    phone: { type: String },
    email: { type: String },
    navLinks: { type: [linkSchema], default: [] },
    legalLinks: { type: [linkSchema], default: [] },
  },
  socialLinks: { type: [linkSchema], default: [] },
});

export default mongoose.models.common ||
  mongoose.model("common", commonSchema);
