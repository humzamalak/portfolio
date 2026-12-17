// Runs after `next build` (npm "postbuild").
import { copyFileSync, rmSync } from "node:fs";

// A static export needs at least one /notes/<slug>/ path, so until a note is published the
// build makes a placeholder page. Remove it so it is never deployed.
rmSync("out/notes/none-yet", { recursive: true, force: true });

// Publish the CV data at /cv.json. The job search bot (humzamalak/job-search) reads it from there.
copyFileSync("src/data/cv.json", "out/cv.json");
