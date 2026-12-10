// @ts-nocheck
// Privacy-conscious product analytics via Vercel Web Analytics.
// No PII, no query text, no emails — only aggregate product identifiers.
import { track } from "@vercel/analytics";

export function trackEvent(name, properties = {}) {
  if (typeof window === "undefined") return;
  try {
    track(name, properties);
  } catch {
    /* analytics must never break the app */
  }
}

export function trackSearch({ length = 0, category = "all", style = "all", pack = "all" } = {}) {
  trackEvent("search", {
    query_length: length,
    has_query: length > 0,
    category,
    style,
    pack,
  });
}

const viewedOnce = new Set();
function trackViewOnce(key, name, properties) {
  if (viewedOnce.has(key)) return;
  viewedOnce.add(key);
  trackEvent(name, properties);
}

export function trackIconView(icon) {
  if (!icon?.id) return;
  trackEvent("icon_view", { icon: icon.id, style: icon.style, pack: icon.pack, category: icon.category });
  if (icon.style === "animated") trackViewOnce(`av:${icon.id}`, "animated_icon_view", { icon: icon.id });
}

export function trackIconCopy(format) {
  trackEvent("icon_copy", { format });
}

export function trackIconDownload(format) {
  trackEvent("icon_download", { format });
}

export function trackFavorite(iconId, added) {
  trackEvent(added ? "favorite_add" : "favorite_remove", { icon: iconId });
}

export function trackCollectionOpen(slug, count = 0) {
  trackViewOnce(`co:${slug}`, "collection_open", { collection: slug, count });
}

export function trackCompareOpen(count = 0) {
  trackViewOnce("compare", "compare_open", { count });
}
