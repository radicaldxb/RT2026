import Link from "next/link";
import Image from "next/image";
import { trackAttrs } from "@/lib/trackAttrs";

/** One link per project. `items` are catalogue entries with an `image`. */
export default function ProjectGrid({ items, entry, onOpen }) {
  return (
    <ul className="rt-projects">
      {items.map((item) => (
        <li key={item.slug}>
          <Link
            href={`/work/${item.slug}`}
            className="rt-project"
            onClick={onOpen}
            {...trackAttrs("case_study_click", { project: item.slug, entry })}
          >
            <span className="rt-project-img" style={{ display: "block" }}>
              <Image src={item.image} alt="" fill sizes="(max-width: 570px) 89vw, (max-width: 850px) 44vw, 380px" />
              {item.stamp ? <Image className="rt-stamp" src="/logos/RT-Logo-New.svg" alt="" width={46} height={42} unoptimized /> : null}
            </span>
            <small>
              {item.scope}
              {item.relationship === "in-house" ? ` · ${item.status}` : ""}
            </small>
            <h3 className="rt-h3">{item.name}</h3>
            <p>{item.summary}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
