import { fetchEventApi } from "./eventApi";

export interface Exhibitor {
  id: string;
  name: string;
  description: string | null;
  logoUrl: string | null;
}

interface ApiExhibitor {
  id: string;
  exhibitorId: string;
  companyName: string;
  description: string | null;
  logoUrl: string | null;
  website: string | null;
  boothNumber: string | null;
  category: string | null;
}

/** Exhibitors of an edition on the event platform, the current one by default. */
export async function getEventExhibitors(edition?: number): Promise<Exhibitor[]> {
  const body = await fetchEventApi<{ data: ApiExhibitor[] }>(
    "/exhibitors",
    edition
  );
  return (body?.data ?? [])
    .map((raw) => ({
      id: raw.id,
      name: raw.companyName,
      description: raw.description,
      logoUrl: raw.logoUrl,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
