import type { Metadata } from "next";
import "./globals.css";
import { IBM_Plex_Serif, IBM_Plex_Sans, Geist } from 'next/font/google'
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const plexSerif = IBM_Plex_Serif({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-display',
})

const plexSans = IBM_Plex_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
})

export const metadata: Metadata = {
  title: "Zav Checkpoint",
  description: "Osobní portfolio a herní kolekce",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="cs" className={cn("h-full", "antialiased", plexSerif.variable, plexSans.variable, "font-sans", geist.variable)}>
      <body className="min-h-full flex flex-col font-body">{children}</body>
    </html>
  );
}