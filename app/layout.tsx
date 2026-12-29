import type { Metadata } from "next";
import { Anton, Barlow } from "next/font/google";
import { requestOrigin } from "@/lib/origin";
import "./globals.css";

const display = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
});

const body = Barlow({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-body",
});

export async function generateMetadata(): Promise<Metadata> {
  const origin = await requestOrigin();
  return {
    metadataBase: new URL(origin),
    title: "Cofounder Crash Test",
    description: "Two founders. Crash-test the hard calls before you sign anything.",
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const origin = await requestOrigin();
  const image = `${origin}/og.jpg`;
  return (
    <html lang="en">
      <head>
        <meta property="og:title" content="Cofounder Crash Test" />
        <meta property="og:description" content="You think you're aligned. Prove it." />
        <meta property="og:image" content={image} />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Cofounder Crash Test" />
        <meta name="twitter:description" content="You think you're aligned. Prove it." />
        <meta name="twitter:image" content={image} />
      </head>
      <body className={`${display.variable} ${body.variable}`}>{children}</body>
    </html>
  );
}
