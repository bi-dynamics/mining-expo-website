import { EDITION_DAYS, EDITION_YEAR } from "@/lib/edition";

/** The current edition's days with their public opening and closing times,
 *  shown above the expo and conference schedules. */
function EventDays() {
  return (
    <section className="flex items-center justify-center w-full h-fit pt-16 bg-slate-100">
      <div className="w-[90%] lg:w-[80%] h-full flex flex-col items-center justify-center gap-8">
        <h2 className="text-2xl md:text-5xl font-poppins font-bold text-black text-center">
          Mining Expo &amp; Conference {EDITION_YEAR}
        </h2>
        <ul className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 font-rubik">
          {EDITION_DAYS.map((day) => (
            <li
              key={day.date}
              className="flex flex-col items-center justify-center gap-2 rounded-xl bg-expoBlue text-white p-6 text-center"
            >
              <span className="font-semibold text-lg">{day.date}</span>
              <span className="text-white/80">{day.hours}</span>
              {day.finalDay && (
                <span className="text-expoOrange text-sm font-semibold">
                  Final Day
                </span>
              )}
            </li>
          ))}
        </ul>
        <p className="text-black/70 font-rubik text-sm lg:text-base text-center">
          Public opening and closing times at the Windhoek Show Grounds.
        </p>
      </div>
    </section>
  );
}

export default EventDays;
