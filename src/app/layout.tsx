import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/dm-sans";
import "@fontsource/amiri/400.css";
import "@fontsource/amiri/700.css";
import "./globals.css";
import { ms } from "@/lib/i18n/ms";

export const metadata: Metadata = {
  title: "IPAKSI.AI",
  description: ms.meta.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1e6f61",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ms">
      <body>
        {/* Mobile-first: lajur 430px di tengah pada skrin besar */}
        <div className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col overflow-x-clip bg-cream sm:shadow-2xl">
          {children}
        </div>
      </body>
    </html>
  );
}
