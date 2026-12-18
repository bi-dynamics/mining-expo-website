import React, { Suspense } from "react";
import { Metadata } from "next";
import PageBanner from "@/components/PageBanner";
import { ExhibitorsWithSuspense } from "@/components/ExhibitorsWithSuspense";
import ExhibitorsSkeleton from "@/components/ExhibitorsSkeleton";
import { EDITION_YEAR } from "@/lib/edition";

export const metadata: Metadata = {
  title: "Exhibitors",
  description: `View all exhibitors attending the Mining Expo & Conference ${EDITION_YEAR}`,
  openGraph: {
    images: [{ url: "../../opengraph-image.jpg" }],
  },
};

const ExhibitorsPage = () => {
  return (
    <div className="flex flex-col items-center justify-center w-full h-full">
      <PageBanner title="Exhibitors" />
      <Suspense fallback={<ExhibitorsSkeleton />}>
        <ExhibitorsWithSuspense />
      </Suspense>
    </div>
  );
};

export default ExhibitorsPage;
