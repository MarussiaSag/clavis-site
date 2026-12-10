import type { Viewport } from "next";
import { Golos_Text, Manrope, Playfair_Display } from "next/font/google";
import { JsonLd, organizationJsonLd, websiteJsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { TelegramFloatButton } from "@/components/telegram-float-button";
import { getSiteContact, getTelegramHref } from "@/lib/site-contact";
import { siteMetadata } from "@/lib/site-metadata";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const golos = Golos_Text({
  variable: "--font-golos",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
});

export const metadata = siteMetadata;
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const contact = await getSiteContact();
  const telegramHref = getTelegramHref(contact);

  return (
    <html lang="ru" className={`${manrope.variable} ${playfair.variable} ${golos.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <JsonLd data={[organizationJsonLd(contact), websiteJsonLd()]} />
        {children}
        <SiteFooter />
        <TelegramFloatButton href={telegramHref} />
      </body>
    </html>
  );
}
