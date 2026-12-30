import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Providers from "@/providers";
import {
  Plus_Jakarta_Sans,
  Playfair_Display,
  Dancing_Script,
  JetBrains_Mono,
} from "next/font/google";
import { cn } from "@/lib/utils";
import { isChristmasSeason } from "@/lib/season";
import { SeasonProvider } from "@/components/pets-santa/season-provider";
import { SITE_COPY } from "@/components/pets-santa/site-copy";

// Pet Pixie Studio typography (matches the original frontend project exactly)
const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["600", "700"],
  variable: "--font-heading",
});

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-script-g",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-mono-g",
});

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

// Pages are built ahead of time, so rebuild them hourly to notice a season change.
export const revalidate = 3600;

export function generateMetadata(): Metadata {
  const copy = SITE_COPY[isChristmasSeason() ? "christmas" : "everyday"];
  return {
    title: copy.metaTitle,
    description: copy.metaDescription,
    icons: { icon: copy.logo, shortcut: copy.logo },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        "font-sans",
        plusJakartaSans.variable,
        playfairDisplay.variable,
        dancingScript.variable,
        jetBrainsMono.variable,
      )}
    >
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <SeasonProvider isChristmas={isChristmasSeason()}>
          <Providers>{children}</Providers>
        </SeasonProvider>
      </body>
    </html>
  );
}
