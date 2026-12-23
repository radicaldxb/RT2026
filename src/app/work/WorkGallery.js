"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import ProjectGrid from "@/components/ProjectGrid";
import { RELATIONSHIPS, WORK_FILTERS } from "./projectMeta";
import { saveWorkPlace, takeWorkPlace } from "./workReturn";

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function filterFromUrl() {
  const type = new URLSearchParams(window.location.search).get("type");
  return WORK_FILTERS.some((item) => item.id === type) ? type : "all";
}

/** Server-rendered with every project; the filter is applied from the URL before the first paint. */
export default function WorkGallery({ projects }) {
  const [filter, setFilter] = useState("all");
  const [place, setPlace] = useState(null);

  useBrowserLayoutEffect(() => {
    setFilter(filterFromUrl());
    const saved = takeWorkPlace();
    if (saved !== null) setPlace(saved);
    const onPop = () => setFilter(filterFromUrl());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useBrowserLayoutEffect(() => {
    if (place === null) return;
    window.scrollTo({ top: place, behavior: "instant" });
  }, [place, filter]);

  const choose = (id) => {
    setPlace(null);
    setFilter(id);
    const params = new URLSearchParams(window.location.search);
    if (id === "all") params.delete("type");
    else params.set("type", id);
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  };

  return (
    <>
      <p aria-live="polite">{WORK_FILTERS.find((item) => item.id === filter).hint}</p>
      <div className="rt-filters" role="group" aria-label="Filter projects">
        {WORK_FILTERS.map((item) => (
          <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => choose(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      {RELATIONSHIPS.map((group) => {
        const items = projects.filter(
          (item) => item.relationship === group.id && (filter === "all" || item.areas.includes(filter)),
        );
        if (items.length === 0) return null;
        return (
          <section key={group.id} className="rt-collection" aria-labelledby={`work-${group.id}`}>
            <h2 className="rt-h2" id={`work-${group.id}`}>{group.label}</h2>
            <ProjectGrid items={items} entry="work-index" onOpen={() => saveWorkPlace(filter)} />
          </section>
        );
      })}
    </>
  );
}
