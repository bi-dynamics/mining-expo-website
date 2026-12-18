import type { ExhibitorData } from "@/lib/getExhibitors";
import { getEventExhibitors } from "@/lib/getEventExhibitors";
import { PAST_EVENT_PLATFORM_EDITIONS } from "@/lib/eventApi";
import PastPresentations from "./PastPresentations";

/** Exhibitors of past editions that ran on the event platform (2026 onwards),
 *  shaped like the Firestore exhibitors that earlier years use. Only those
 *  with a logo are kept, since Past Events shows exhibitors by logo. */
async function getEventPlatformExhibitors(): Promise<
  Record<number, ExhibitorData[]>
> {
  const entries = await Promise.all(
    PAST_EVENT_PLATFORM_EDITIONS.map(async (edition) => {
      const exhibitors = await getEventExhibitors(edition);
      const withLogo: ExhibitorData[] = exhibitors
        .filter((exhibitor) => exhibitor.logoUrl)
        .map((exhibitor) => ({
          id: exhibitor.id,
          name: exhibitor.name,
          description: exhibitor.description ?? undefined,
          logo: exhibitor.logoUrl ?? undefined,
        }));
      return [edition, withLogo] as const;
    })
  );
  return Object.fromEntries(entries);
}

export default async function PastPresentationsPage() {
  const eventExhibitors = await getEventPlatformExhibitors();
  return <PastPresentations eventExhibitors={eventExhibitors} />;
}
