import { describe, expect, it } from "vitest";
import { approvedTestimonials, testimonials } from "@/lib/testimonials";
import { FORMULA, SERVICES, WAYS_TO_WORK, chatHref } from "@/lib/offer";
import { FORMULA_STORY, matchesFilter } from "@/app/work/projectMeta";
import { portfolio } from "@/app/work/projects";

describe("testimonials", () => {
  it("publishes no testimonials by default", () => {
    expect(testimonials).toEqual([]);
    expect(approvedTestimonials()).toEqual([]);
  });

  it("ignores entries that are not approved or incomplete", () => {
    expect(
      approvedTestimonials([
        { quote: "Unapproved fixture", name: "Fixture", approved: false },
        { quote: "", name: "Fixture", approved: true },
        { quote: "No name", approved: true },
      ]),
    ).toEqual([]);
  });

  it("keeps one approved fixture supplied outside production data", () => {
    const fixture = [
      {
        quote: "Approved fixture quote",
        name: "Fixture Name",
        role: "Fixture role",
        organisation: "Fixture organisation",
        project: "bella-conversational-ai",
        approved: true,
      },
    ];
    expect(approvedTestimonials(fixture)).toEqual(fixture);
    expect(testimonials).toEqual([]);
  });
});

describe("formula", () => {
  it("keeps the exact equation and expansion", () => {
    expect(FORMULA.equation).toBe("BI = C + Ex × T²");
    expect(FORMULA.expanded).toBe("Bold Ideas = Creative + Experience × Technology²");
  });
});

describe("services and engagement links", () => {
  it("links to chat with context and without sending a message", () => {
    for (const item of [...SERVICES, ...WAYS_TO_WORK]) {
      const href = chatHref(item.chatRef, "test");
      expect(href).not.toContain("message=");
      expect(href).toContain(`ref=${item.chatRef}`);
    }
  });

  it("keeps every proof link pointed at an existing project", () => {
    const slugs = new Set(portfolio.map((item) => item.slug));
    for (const service of SERVICES) {
      for (const proof of service.proof) {
        expect(slugs.has(proof.href.replace("/work/", ""))).toBe(true);
      }
    }
  });
});

describe("work classification", () => {
  it("excludes brand-only projects from the AI implementation filter", () => {
    expect(matchesFilter("bella-conversational-ai", "ai")).toBe(false);
    expect(matchesFilter("ai-networks", "ai")).toBe(false);
    expect(matchesFilter("bella-conversational-ai", "brand")).toBe(true);
    expect(matchesFilter("rt-agent", "ai")).toBe(true);
    expect(matchesFilter("fluffyfriends", "ai")).toBe(true);
  });

  it("omits the technology field for Bella", () => {
    expect(FORMULA_STORY["bella-conversational-ai"].technology).toBeUndefined();
    expect(FORMULA_STORY.fluffyfriends.technology).toBeTruthy();
  });

  it("includes the RT Agent case study", () => {
    expect(portfolio.some((item) => item.slug === "rt-agent")).toBe(true);
  });
});
