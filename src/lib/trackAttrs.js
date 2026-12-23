/** Attributes read by ClickTracker. Only service, project and entry point are recorded. */
export function trackAttrs(event, { service, project, entry } = {}) {
  const attrs = { "data-track-event": event };
  if (service) attrs["data-service"] = service;
  if (project) attrs["data-project"] = project;
  if (entry) attrs["data-entry"] = entry;
  return attrs;
}
