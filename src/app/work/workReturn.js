/** Remembers the filter and place on /work so "Back to work" can restore both. */
const KEY = "rt_work_place";

export function saveWorkPlace(filter) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ filter, y: window.scrollY, restore: false }));
  } catch {
    // Returning still works, from the top of the page.
  }
}

/** Called by "Back to work". Returns the URL to open. */
export function requestWorkPlace() {
  try {
    const place = JSON.parse(sessionStorage.getItem(KEY));
    if (!place) return "/work";
    sessionStorage.setItem(KEY, JSON.stringify({ ...place, restore: true }));
    return place.filter && place.filter !== "all" ? `/work?type=${place.filter}` : "/work";
  } catch {
    return "/work";
  }
}

export function takeWorkPlace() {
  try {
    const place = JSON.parse(sessionStorage.getItem(KEY));
    if (!place?.restore) return null;
    sessionStorage.setItem(KEY, JSON.stringify({ ...place, restore: false }));
    return place.y;
  } catch {
    return null;
  }
}
