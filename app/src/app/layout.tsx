import type { Metadata } from "next";
import "./globals.css";
import "./studio.css";
import "./movies.css";
import "./tapes-journal.css";
import "./scrapbook.css";
import "./scrapbook-vintage.css";
import "./fieldwork.css";
import "./scrapbook-mobile.css";

export const metadata: Metadata = {
  title: "Bunkbuddy | Your daily space",
  description: "Your private space for plans, films, writing, and memories"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
