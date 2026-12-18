import { EDITION_YEAR } from "./edition";

const EVENT_API_ROOT = "https://event.wemotive.in/api/v1/public/events/slug";

/** Each edition's event on the event platform. Add the new edition's slug once
 *  its event is set up there; until then fetchEventApi returns null for it and
 *  the current-event pages show their "coming soon" states. Keep past
 *  editions: Past Events reads their exhibitors from here. */
const EVENT_SLUGS: Record<number, string> = {
  2026: "mining-expo-2026-mpb3pqiq",
};

/** Past editions that ran on the event platform. Their exhibitors are not in
 *  Firestore, so Past Events reads them from the platform instead. */
export const PAST_EVENT_PLATFORM_EDITIONS = Object.keys(EVENT_SLUGS)
  .map(Number)
  .filter((edition) => edition < EDITION_YEAR);

/** Asset URLs in responses (exhibitor logos, speaker photos) are pre-signed
 *  and expire after 1 hour, so the cache window must stay well below that. */
const REVALIDATE_SECONDS = 300;

/** Fetches a public event API endpoint for an edition (the current one by
 *  default) server-side with ISR caching. Returns null on any failure, or when
 *  the edition has no event on the platform yet, so callers can fall back to
 *  empty states. */
export async function fetchEventApi<T>(
  path: string,
  edition: number = EDITION_YEAR
): Promise<T | null> {
  const slug = EVENT_SLUGS[edition];
  if (!slug) {
    return null;
  }
  try {
    const res = await fetch(`${EVENT_API_ROOT}/${slug}${path}`, {
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) {
      console.error(`Event API ${path} responded with ${res.status}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (error) {
    console.error(`Failed to fetch event API ${path}:`, error);
    return null;
  }
}
