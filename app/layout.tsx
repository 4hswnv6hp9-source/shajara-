import type { Metadata } from "next";
import "./globals.css";
import "./premium.css";
import "./reader-enhancements.css";

export const metadata: Metadata = {
  title: { default: "The Knowledge Library", template: "%s | The Knowledge Library" },
  description: "A thoughtful digital library for curious minds.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
