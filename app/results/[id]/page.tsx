import type { Metadata } from "next";
import { absoluteUrl, requestOrigin } from "@/lib/origin";
import { ResultsClient } from "./results-client";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const origin = await requestOrigin();
  const image = absoluteUrl(origin, `/api/og/${id}`);
  return {
    metadataBase: new URL(origin),
    title: "Crash report · Cofounder Crash Test",
    description: "Alignment, mind-reading, and the clashes to talk through before you sign anything.",
    openGraph: {
      title: "Cofounder Crash Test results",
      url: absoluteUrl(origin, `/results/${id}`),
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      images: [image],
    },
  };
}

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const origin = await requestOrigin();
  const image = absoluteUrl(origin, `/api/og/${id}`);
  return (
    <>
      <meta property="og:image" content={image} />
      <meta property="og:url" content={absoluteUrl(origin, `/results/${id}`)} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:card" content="summary_large_image" />
      <ResultsClient id={id} />
    </>
  );
}
