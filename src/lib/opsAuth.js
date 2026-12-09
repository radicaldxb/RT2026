import { timingSafeEqual } from "crypto";

/** Basic auth check against OPS_PASSWORD (any username). False when unset. */
export function isOpsAuthorized(authorizationHeader) {
  const password = process.env.OPS_PASSWORD?.trim();
  if (!password) return false;
  const header = authorizationHeader || "";
  if (!header.startsWith("Basic ")) return false;
  const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
  const supplied = Buffer.from(decoded.slice(decoded.indexOf(":") + 1));
  const expected = Buffer.from(password);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}
