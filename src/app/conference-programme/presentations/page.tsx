import React from "react";
import PageBanner from "@/components/PageBanner";
import { Download } from "lucide-react";
import Link from "next/link";
import clsx from "clsx";
import { EDITION_YEAR } from "@/lib/edition";

interface Presentation {
  file: string;
  alt: string;
}

interface PresentationSection {
  title: string;
  /** Shown in place of the list while a programme has nothing published yet. */
  emptyMessage?: string;
  presentations: Presentation[];
}

/** The current edition's presentations, by programme section, e.g.
 *  { title: "Mining Conference", presentations: [{ file, alt }] }. Put the
 *  PDFs in public/Past-Presentations/<year>/ from the start: when the year
 *  rolls over, its sections move to Past Events without moving any files. */
const sections: PresentationSection[] = [];

const PresentationsPage = () => {
  return (
    <div className="flex flex-col  w-full h-full">
      <PageBanner title={`${EDITION_YEAR} Presentations`} />
      <div className="py-16 gap-16 flex items-center justify-center flex-col w-[90%] lg:w-[60%]  mx-auto">
        <h2 className="text-xl md:text-5xl font-poppins font-bold text-black text-center">
          {EDITION_YEAR} Conference Presentations
        </h2>

        {sections.length === 0 && (
          <p className="text-sm lg:text-lg text-center text-black/60 font-rubik border border-dashed border-black/20 rounded-xl p-6">
            The {EDITION_YEAR} conference presentations will be published here
            after the conference. Presentations from previous years are under{" "}
            <Link
              href="/past-presentations"
              className="font-semibold text-expoBlue underline hover:text-expoOrange"
            >
              Past Events
            </Link>
            .
          </p>
        )}

        {sections.map((section) => (
          <section key={section.title} className="w-full flex flex-col gap-6">
            <h3 className="text-lg md:text-3xl font-poppins font-bold text-expoBlue text-center">
              {section.title}
            </h3>

            {section.presentations.length > 0 ? (
              <div className="flex flex-col gap-2 items-start justify-center">
                {section.presentations.map((presentation, index) => (
                  <Link
                    href={presentation.file}
                    download={presentation.file}
                    target="_blank"
                    key={presentation.file}
                    className={clsx(
                      "w-full flex items-center justify-center shrink group bg-expoBlue hover:bg-expoOrange transition-colors rounded-xl font-semibold",
                      { "bg-expoBlue/85": index % 2 !== 0 }
                    )}
                  >
                    <p className="text-sm lg:text-lg w-full text-white p-4">
                      {presentation.alt}
                    </p>
                    <Download className="h-4 w-4 mx-4 text-white transition-colors group-hover:text-expoBlue" />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm lg:text-lg text-center text-black/60 font-rubik border border-dashed border-black/20 rounded-xl p-6">
                {section.emptyMessage}
              </p>
            )}
          </section>
        ))}
      </div>
    </div>
  );
};

export default PresentationsPage;
