import { Baloo_2 } from "next/font/google";
import World from "../components/World";
import { getCatalogue } from "../lib/youtube";
import "./globals.css";

const baloo = Baloo_2({ subsets: ["latin", "devanagari"], display: "swap" });

export const revalidate = 300;

export const metadata = {
  title: { default: "Rainbow Story For Kids", template: "%s | Rainbow Story For Kids" },
  description: "A playground for little learners: letters, numbers, Hindi, colouring, games and videos.",
  icons: { icon: "/icon.svg" }
};

export const viewport = { themeColor: "#58bdff" };

export default async function RootLayout({ children }) {
  const catalogue = await getCatalogue();
  return (
    <html lang="en">
      <body className={baloo.className}>
        <World catalogue={catalogue}>{children}</World>
      </body>
    </html>
  );
}
