import type { Metadata } from "next";
import { headers } from "next/headers";
import "../../../app/globals.css";
import "./admin-fonts.css";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "ABM | Backend Console",
  description: "ABM",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Render per request so Next can stamp the CSP nonce (set in proxy.ts) on its scripts.
  await headers();
  return (
    <html lang="en">
      <body className={`admin-console antialiased overflow-hidden`}>
        <Toaster />
        {children}
      </body>
    </html>
  );
}
