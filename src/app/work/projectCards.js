import { portfolio } from "./projects";
import { CATALOGUE } from "./projectMeta";

const BY_SLUG = new Map(portfolio.map((project) => [project.slug, project]));

/** Catalogue entries with just the media a card needs, so full case copy stays out of the page. */
export const PROJECT_CARDS = CATALOGUE.map((entry) => ({
  ...entry,
  image: BY_SLUG.get(entry.slug).image,
  stamp: Boolean(BY_SLUG.get(entry.slug).stamp),
}));
