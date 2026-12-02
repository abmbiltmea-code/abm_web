import type { Metadata } from "next";
import { headers } from "next/headers";
import "../globals.css";
import LenisProvider from "../components/client/layout/LenisProvider";
import Header from "../components/client/layout/Header";
import Footer from "../components/client/layout/Footer";
import IntroAnimation from "../components/client/animations/IntroAnimation";
import { Toaster } from "sonner";
import { getCommon } from "@/lib/services/common.service";
import { getTags } from "@/lib/services/tags.service";
import {
  BodyScripts,
  HeadScripts,
} from "../components/client/layout/TrackingScripts";

export const metadata: Metadata = {
  title: "ABM",
  description: "The Future of Construction",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Header & footer: Admin → Header & Footer. Tracking scripts: Admin → Settings.
  // Per-request CSP nonce from proxy.ts (also keeps pages dynamic so Next can stamp it).
  const [common, tags, nonce] = await Promise.all([
    getCommon(),
    getTags(),
    headers().then((h) => h.get("x-nonce") ?? undefined),
  ]);

  return (
    <html style={{ overflow: "hidden" }} className={`h-full antialiased`}>
      <head>
        <HeadScripts html={tags.headerScript} nonce={nonce} />
      </head>
      <body className="min-h-full flex flex-col">
        <BodyScripts html={tags.bodyScript} nonce={nonce} />
        <Toaster />
        <LenisProvider>
          <IntroAnimation />
          <Header data={common.header} socials={common.socialLinks} />
          {children}
          <Footer data={common.footer} socials={common.socialLinks} />
        </LenisProvider>
      </body>
    </html>
  );
}
