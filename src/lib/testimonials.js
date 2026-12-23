/**
 * Public testimonials. Only entries with approved: true are rendered.
 * Keep unapproved candidates and their evidence out of this file.
 * Candidate notes for founder review live in docs/review/testimonial-candidates.md.
 */
export const testimonials = [];

export function approvedTestimonials(list = testimonials) {
  return (Array.isArray(list) ? list : []).filter(
    (item) => item?.approved === true && typeof item.quote === "string" && item.quote.trim() && item.name,
  );
}
