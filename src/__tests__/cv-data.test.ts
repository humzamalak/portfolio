import cv from "@/data/cv.json";
import { education, experience, roleFromCv } from "@/data/experience";

describe("cv.json is the one source of CV facts", () => {
  it("gives every role on the site its employer, title, dates and bullets", () => {
    expect(experience.map(r => r.id)).toEqual(cv.work.map(w => w.id));
    for (const [i, work] of cv.work.entries()) {
      const role = experience[i];
      expect(role.company).toBeTruthy();
      expect(role.company).toBe(work.name);
      expect(role.role).toBe(work.position);
      expect(role.startDate).toBe(work.startDate);
      expect(role.endDate).toBe(work.endDate);
      expect(role.current).toBe(!work.endDate);
      expect(role.achievements).toEqual(work.highlights);
    }
  });

  it("marks exactly one role as current", () => {
    expect(experience.filter(r => r.current)).toHaveLength(1);
  });

  it("fails loudly when a new CV role has no site summary", () => {
    const work = { id: "new-role", name: "Acme", position: "Engineer", startDate: "2027-01", highlights: [] };
    expect(() => roleFromCv(work, {})).toThrow(/new-role/);
  });

  it("lists education and clearances from the CV", () => {
    expect(education).toEqual([
      "BSc Computer Science (Hons), University of Kent, 2019",
      "SC security clearance (Home Office, via PA Consulting; now lapsed), 2021–2023",
    ]);
  });

  it("keeps the phone number out of the public file", () => {
    expect(JSON.stringify(cv)).not.toMatch(/\b0\d{4}\s?\d{6}\b|phone/i);
  });
});
