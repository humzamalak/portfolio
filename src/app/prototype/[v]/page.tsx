import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PrototypeView from "@/components/home/prototype-view";
import { buildHomeData } from "@/data/home";
import { getPublishedNotes } from "@/lib/notes";

// Temporary: one full-size route per home page version, for choosing by feel. Not indexed.
const IDS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
type Params = { params: Promise<{ v: string }> };

export const dynamicParams = false;
export function generateStaticParams() { return IDS.map(v => ({ v })); }
export const metadata: Metadata = { title: "Prototype", robots: { index: false, follow: false } };

export default async function PrototypePage({ params }: Params) {
  const { v } = await params;
  if (!IDS.includes(v)) notFound();
  const notes = getPublishedNotes().map(({ slug, title, excerpt, category, readTime }) => ({ slug, title, excerpt, category, readTime }));
  return <PrototypeView data={buildHomeData(notes)} version={v} />;
}
