import Runbook from "@/components/home/v1-runbook";
import { buildHomeData } from "@/data/home";
import { getPublishedNotes } from "@/lib/notes";

// Server wrapper: builds the home data at build time. The version shown here is a placeholder
// until one of the /prototype/ versions is picked; then the others are deleted.
export default function Page() {
  const notes = getPublishedNotes().map(({ slug, title, excerpt, category, readTime }) => ({ slug, title, excerpt, category, readTime }));
  return <Runbook data={buildHomeData(notes)} />;
}
