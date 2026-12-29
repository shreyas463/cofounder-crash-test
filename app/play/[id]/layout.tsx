import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Crash test in progress · Cofounder Crash Test",
  description: "Make your call, then predict your partner. Answers stay hidden until you both finish.",
};

export default function PlayLayout({ children }: { children: React.ReactNode }) {
  return children;
}
