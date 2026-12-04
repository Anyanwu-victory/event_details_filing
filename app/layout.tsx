import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Personalize Your Christmas Flyer",
  description: "Add your name and photo to the Christmas Carol Concert flyer and download your own copy.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
