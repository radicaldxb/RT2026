import { describe, expect, it } from "vitest";
import { approvedTestimonials, testimonials } from "@/lib/testimonials";
import { FORMULA, SERVICES, WAYS_TO_WORK, chatHref, serviceChatHref } from "@/lib/offer";
import { CATALOGUE, FORMULA_STORY, WORK_FILTERS, filterProjects, getCatalogueEntry } from "@/app/work/projectMeta";
import { SCENE_COUNT, STOPS, sceneAt } from "@/app/home/sceneMath";
import { starterMessage } from "@/lib/chatStarter";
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

describe("services and chat links", () => {
  it("carries context, and a starter only where one is defined", () => {
    for (const way of WAYS_TO_WORK) {
      const href = chatHref(way.chatRef, "test");
      expect(href).toBe(`/chat?ref=${way.chatRef}&source=test`);
    }
    for (const service of SERVICES) {
      const params = new URLSearchParams(serviceChatHref(service).split("?")[1]);
      expect(params.get("ref")).toBe(service.chatRef);
      expect(params.get("source")).toBe("services");
      expect(params.get("message")).toBe(service.starter);
    }
  });

  it("gives every service its own page and an existing related project", () => {
    const slugs = new Set(portfolio.map((item) => item.slug));
    for (const service of SERVICES) {
      expect(service.href).toBe(`/services/${service.id}`);
      expect(slugs.has(service.proof.href.replace("/work/", ""))).toBe(true);
    }
  });
});

describe("chat starter", () => {
  it("prefers an explicit message", () => {
    expect(starterMessage({ message: "Hello", ref: "kahulife", source: "portfolio" })).toBe("Hello");
  });

  it("still supports older portfolio and article links", () => {
    expect(starterMessage({ ref: "payment-partners", source: "portfolio" })).toContain("payment partners");
    expect(starterMessage({ ref: "ai-is-rocket-fuel", source: "insights" })).toContain("ai is rocket fuel");
  });

  it("leaves the input empty for general links", () => {
    expect(starterMessage({ ref: "nav", source: "nav" })).toBe("");
    expect(starterMessage({ ref: "insights", source: "insights" })).toBe("");
    expect(starterMessage()).toBe("");
  });
});

describe("work catalogue", () => {
  it("lists 18 client and 5 in-house projects, led by Radical Studio", () => {
    expect(filterProjects("all", "client")).toHaveLength(18);
    const inHouse = filterProjects("all", "in-house");
    expect(inHouse).toHaveLength(5);
    expect(inHouse[0]).toMatchObject({ slug: "radical-studio", status: "In development" });
  });

  it("has a case page for every entry and no duplicates", () => {
    const pages = new Set(portfolio.map((item) => item.slug));
    const slugs = CATALOGUE.map((item) => item.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs.every((slug) => pages.has(slug))).toBe(true);
    expect(portfolio.every((item) => getCatalogueEntry(item.slug))).toBe(true);
  });

  it("offers exactly four filters and uses only those areas", () => {
    expect(WORK_FILTERS.map((item) => item.label)).toEqual(["All", "Creative", "Experience", "Technology"]);
    const areas = new Set(WORK_FILTERS.slice(1).map((item) => item.id));
    expect(CATALOGUE.every((item) => item.areas.length && item.areas.every((area) => areas.has(area)))).toBe(true);
  });

  it("keeps brand work for AI companies out of Technology", () => {
    expect(getCatalogueEntry("bella-conversational-ai").areas).toEqual(["creative"]);
    expect(getCatalogueEntry("ai-networks").areas).toEqual(["creative"]);
    expect(FORMULA_STORY["bella-conversational-ai"].technology).toBeUndefined();
  });

  it("shows commerce, platforms and installations under Technology, not only AI", () => {
    const slugs = filterProjects("technology").map((item) => item.slug);
    expect(slugs).toEqual(expect.arrayContaining(["akshaak", "webinarlife", "1001-inventions-games", "radical-studio"]));
  });
});

describe("homepage scenes", () => {
  it("lands each control target in its own scene", () => {
    const ratio = 1 / 3.4;
    STOPS.slice(0, SCENE_COUNT - 1).forEach((stop, index) => expect(sceneAt(stop, ratio)).toBe(index));
    expect(sceneAt(1 + ratio, ratio)).toBe(SCENE_COUNT - 1);
  });
});
