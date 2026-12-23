import { serif } from "@/lib/fonts";
import { FORMULA, SERVICES } from "@/lib/offer";
import { trackAttrs } from "@/lib/trackAttrs";
import Link from "next/link";

const TERMS = [
  { text: "BI", color: "#0a0a0a" },
  { text: "=", color: "#0a0a0a" },
  { text: "C", color: "#1ACDEB", service: "brand" },
  { text: "+", color: "#0a0a0a" },
  { text: "Ex", color: "#E18949", service: "digital" },
  { text: "×", color: "#0a0a0a" },
  { text: "T²", spoken: "T squared", color: "#6B17DA", service: "ai" },
];

/**
 * Live HTML equation. Terms fade in on entry through CSS; the full expression
 * is present in the markup, including without JavaScript and with reduced motion.
 */
export default function FormulaEquation({ linkTerms = true, size = "large", entry = "formula" }) {
  const textSize =
    size === "large"
      ? "text-[clamp(2.6rem,8vw,5.5rem)]"
      : "text-[clamp(2rem,5vw,3.25rem)]";

  return (
    <div className="text-center">
      <p
        className={`${textSize} font-bold leading-[1.05] tracking-tight inline-flex items-baseline justify-center gap-2 md:gap-3 flex-wrap`}
        style={serif}
      >
        {TERMS.map((term, index) => {
          const service = linkTerms && term.service ? SERVICES.find((s) => s.id === term.service) : null;
          const style = { color: term.color, animationDelay: `${index * 140}ms` };
          const className = "rt-formula-term inline-block px-1 py-1";
          if (service) {
            return (
              <Link
                key={`${term.text}-${index}`}
                href={service.href}
                className={`${className} underline-offset-[0.18em] hover:underline focus-visible:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black rounded-sm`}
                style={style}
                aria-label={`${term.spoken || term.text}, ${service.element}: ${service.name}`}
                {...trackAttrs("service_select", { service: service.id, entry })}
              >
                <span aria-hidden="true">{term.text}</span>
              </Link>
            );
          }
          return (
            <span key={`${term.text}-${index}`} className={className} style={style}>
              {term.text}
            </span>
          );
        })}
      </p>
      <p className="text-sm md:text-base tracking-[0.08em] text-gray-600 mt-4">
        {FORMULA.expanded}
      </p>
    </div>
  );
}
