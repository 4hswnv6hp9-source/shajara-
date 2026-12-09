import type { Metadata } from "next";
import "./globals.css";
import ArticleDrawer from "../components/ArticleDrawer";
import { articles } from "../lib/articles";

export const metadata: Metadata = { title: "Knowledge Atlas", description: "A modern digital library for curious minds." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<ArticleDrawer articles={articles} /></body></html>;
}
