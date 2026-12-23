import Link from "next/link";
import { serif } from "@/lib/fonts";
import { approvedTestimonials } from "@/lib/testimonials";

/** Renders nothing when there are no approved testimonials. */
export default function Testimonials({ items, project }) {
  const approved = approvedTestimonials(items).filter((item) => !project || item.project === project);
  if (approved.length === 0) return null;

  return (
    <section className="relative z-10 w-full px-4 py-14 md:py-20" aria-labelledby="testimonials-heading">
      <div className="max-w-3xl mx-auto">
        <h2
          id="testimonials-heading"
          className="text-xs font-semibold tracking-[0.22em] uppercase text-[#8a8780] mb-6"
        >
          In their words
        </h2>
        <ul className="space-y-8">
          {approved.map((item) => (
            <li key={`${item.name}-${item.quote.slice(0, 24)}`}>
              <figure className="border-l-2 border-[#E18949] pl-5 md:pl-6">
                <blockquote className="text-[clamp(1.15rem,2.2vw,1.5rem)] leading-snug text-black" style={serif}>
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-3 text-sm text-gray-600">
                  <span className="font-semibold text-black">{item.name}</span>
                  {item.role ? `, ${item.role}` : ""}
                  {item.organisation ? `, ${item.organisation}` : ""}
                  {item.year ? ` · ${item.year}` : ""}
                  {item.project ? (
                    <>
                      {" · "}
                      <Link href={`/work/${item.project}`} className="underline underline-offset-2 hover:text-black">
                        See the project
                      </Link>
                    </>
                  ) : null}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
