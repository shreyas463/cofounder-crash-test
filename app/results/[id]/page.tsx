import type { Metadata } from "next";
import { ResultsClient } from "./results-client";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return {
    title: "Crash report · Cofounder Crash Test",
    description: "Alignment, mind-reading, and the clashes to talk through before you sign anything.",
    openGraph: {
      title: "Cofounder Crash Test results",
      images: [`/api/og/${id}`],
    },
    twitter: {
      card: "summary_large_image",
      images: [`/api/og/${id}`],
    },
  };
}

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <meta property="og:image" content={`/api/og/${id}`} />
      <meta name="twitter:image" content={`/api/og/${id}`} />
      <meta name="twitter:card" content="summary_large_image" />
      <ResultsClient id={id} />
    </>
  );
}
