"use client";

import { useEffect, useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isSameDay,
  isToday,
  startOfMonth,
  subMonths,
} from "date-fns";
import { getSavedNotes,saveNotes,SavedNote } from "@/src/lib/storage";

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const specialDates: Record<string, string> = {
  "2026-04-14": "Holiday",
  "2026-04-21": "Event",
  "2026-04-28": "Trip",
};

const monthImages: Record<number, string> = {
  0: "https://images.unsplash.com/photo-1483721310020-03333e577078?auto=format&fit=crop&w=1200&q=80",
  1: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
  2: "https://images.unsplash.com/photo-1493244040629-496f6d136cc3?auto=format&fit=crop&w=1200&q=80",
  3: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
  4: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80",
  5: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
  6: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80",
  7: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
  8: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80",
  9: "https://images.unsplash.com/photo-1476041800959-2f6bb412c8ce?auto=format&fit=crop&w=1200&q=80",
  10: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=1200&q=80",
  11: "https://images.unsplash.com/photo-1482517967863-00e15c9b44be?auto=format&fit=crop&w=1200&q=80",
};

export default function WallCalendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [note, setNote] = useState("");
  const [savedNotes, setSavedNotes] = useState<SavedNote[]>([]);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    setSavedNotes(getSavedNotes());
  }, []);

  useEffect(() => {
    saveNotes(savedNotes);
  }, [savedNotes]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDayIndex = getDay(monthStart);
  const monthKey = format(currentMonth, "yyyy-MM");

  const monthNotes = useMemo(() => {
    return savedNotes.filter((item) => item.monthKey === monthKey);
  }, [savedNotes, monthKey]);

  const selectedRangeLabel = useMemo(() => {
    if (startDate && endDate) {
      return `${format(startDate, "dd MMM yyyy")} - ${format(
        endDate,
        "dd MMM yyyy"
      )}`;
    }

    if (startDate) {
      return format(startDate, "dd MMM yyyy");
    }

    return "No date selected";
  }, [startDate, endDate]);

  const handleDateClick = (day: Date) => {
    if (!startDate || (startDate && endDate)) {
      setStartDate(day);
      setEndDate(null);
      return;
    }

    if (day < startDate) {
      setEndDate(startDate);
      setStartDate(day);
    } else {
      setEndDate(day);
    }
  };

  const handleSaveNote = () => {
    const trimmed = note.trim();
    if (!trimmed) return;

    const newNote: SavedNote = {
      id: Date.now().toString(),
      text: trimmed,
      rangeLabel: selectedRangeLabel,
      monthKey,
      createdAt: new Date().toISOString(),
    };

    setSavedNotes((prev) => [newNote, ...prev]);
    setNote("");
  };

  const handleDeleteNote = (id: string) => {
    setSavedNotes((prev) => prev.filter((item) => item.id !== id));
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentMonth(today);
    setStartDate(today);
    setEndDate(null);
  };

  const containerClasses = darkMode
    ? "mx-auto max-w-7xl rounded-[28px] border border-neutral-700 bg-neutral-900 p-4 shadow-xl md:p-6 text-white transition-all duration-300"
    : "mx-auto max-w-7xl rounded-[28px] border border-neutral-200 bg-[#f8f4ee] p-4 shadow-xl md:p-6 text-neutral-900 transition-all duration-300";

  const panelClasses = darkMode
    ? "rounded-[24px] border border-neutral-700 bg-neutral-800 p-4 shadow-sm md:p-6 transition-all duration-300"
    : "rounded-[24px] border border-neutral-200 bg-white p-4 shadow-sm md:p-6 transition-all duration-300";

  const currentImage =
    monthImages[currentMonth.getMonth()] ||
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80";

  return (
    <div className={containerClasses}>
      <div className="mb-4 flex justify-end">
        <button
          onClick={() => setDarkMode((prev) => !prev)}
          className={`rounded-full px-4 py-2 text-sm font-medium transition ${
            darkMode
              ? "border border-neutral-600 bg-neutral-700 text-white hover:bg-neutral-600"
              : "border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100"
          }`}
        >
          {darkMode ? "Light Mode" : "Dark Mode"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.25fr]">
        <div className="overflow-hidden rounded-[24px] border border-neutral-200 bg-white shadow-sm">
          <div className="relative h-[300px] min-h-[320px] w-full overflow-hidden rounded-[24px] md:h-[400px] lg:h-full">
            <img
              src={currentImage}
              alt="Calendar Hero"
              className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
            <div className="absolute bottom-0 left-0 p-6 text-white">
              <p className="text-sm uppercase tracking-[0.3em] opacity-80">
                Wall Calendar
              </p>
              <h2 className="mt-2 text-3xl font-bold md:text-4xl">
                {format(currentMonth, "MMMM yyyy")}
              </h2>
              <p className="mt-2 max-w-md text-sm text-white/90">
                Interactive planner with range selection, notes, and responsive
                design.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-6">
          <div className={panelClasses}>
            <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p
                  className={`text-xs font-semibold uppercase tracking-[0.3em] ${
                    darkMode ? "text-neutral-400" : "text-neutral-500"
                  }`}
                >
                  Monthly Planner
                </p>
                <h1 className="mt-1 text-2xl font-bold md:text-3xl">
                  {format(currentMonth, "MMMM yyyy")}
                </h1>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    darkMode
                      ? "border border-neutral-600 bg-neutral-700 hover:bg-neutral-600"
                      : "border border-neutral-300 hover:bg-neutral-100"
                  }`}
                >
                  Prev
                </button>
                <button
                  onClick={goToToday}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    darkMode
                      ? "border border-neutral-600 bg-neutral-700 hover:bg-neutral-600"
                      : "border border-neutral-300 hover:bg-neutral-100"
                  }`}
                >
                  Today
                </button>
                <button
                  onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    darkMode
                      ? "border border-neutral-600 bg-neutral-700 hover:bg-neutral-600"
                      : "border border-neutral-300 hover:bg-neutral-100"
                  }`}
                >
                  Next
                </button>
              </div>
            </div>

            <div className="mb-3 grid grid-cols-7 gap-2">
              {weekDays.map((day) => (
                <div
                  key={day}
                  className={`py-2 text-center text-[10px] font-semibold uppercase tracking-wide sm:text-xs md:text-sm ${
                    darkMode ? "text-neutral-400" : "text-neutral-500"
                  }`}
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {Array.from({ length: startDayIndex }).map((_, index) => (
                <div
                  key={`empty-${index}`}
                  className="h-12 w-12 rounded-full bg-transparent md:h-16 md:w-auto md:rounded-2xl"
                />
              ))}

              {daysInMonth.map((date) => {
                const isStart = !!startDate && isSameDay(date, startDate);
                const isEnd = !!endDate && isSameDay(date, endDate);
                const isBetween =
                  !!startDate &&
                  !!endDate &&
                  date > startDate &&
                  date < endDate;
                const isCurrentToday = isToday(date);
                const formattedDate = format(date, "yyyy-MM-dd");
                const specialLabel = specialDates[formattedDate];

                return (
                  <button
                    key={date.toISOString()}
                    onClick={() => handleDateClick(date)}
                    className={[
                      "relative border text-sm font-semibold transition-all duration-200 active:scale-95",
                      "flex flex-col items-center justify-center",
                      "w-12 h-12 rounded-full md:w-auto md:h-16 md:rounded-2xl",
                      isStart
                        ? "border-emerald-600 bg-emerald-600 text-white scale-[1.05]"
                        : "",
                      isEnd
                        ? "border-rose-500 bg-rose-500 text-white scale-[1.05]"
                        : "",
                      isBetween
                        ? "border-emerald-200 bg-emerald-100 text-emerald-900"
                        : "",
                      !isStart && !isEnd && !isBetween
                        ? darkMode
                          ? "border-neutral-700 bg-neutral-900 text-white hover:bg-neutral-700"
                          : "border-neutral-200 bg-neutral-50 text-neutral-800 hover:bg-neutral-100"
                        : "",
                      isCurrentToday && !isStart && !isEnd
                        ? "ring-2 ring-sky-400"
                        : "",
                    ].join(" ")}
                  >
                    <span className="text-sm md:text-base">
                      {format(date, "d")}
                    </span>

                    {specialLabel && (
                      <span
                        className={`mt-0.5 hidden rounded-full px-2 py-0.5 text-[10px] font-medium md:inline-block ${
                          darkMode
                            ? "bg-yellow-500 text-black"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {specialLabel}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div
              className={`mt-5 rounded-2xl p-4 ${
                darkMode ? "bg-neutral-700" : "bg-neutral-100"
              }`}
            >
              <p
                className={`text-xs font-semibold uppercase tracking-[0.2em] ${
                  darkMode ? "text-neutral-300" : "text-neutral-500"
                }`}
              >
                Selected Range
              </p>
              <p className="mt-2 text-base font-semibold">
                {selectedRangeLabel}
              </p>
            </div>
          </div>

          <div className={panelClasses}>
            <div className="mb-4">
              <p
                className={`text-xs font-semibold uppercase tracking-[0.3em] ${
                  darkMode ? "text-neutral-400" : "text-neutral-500"
                }`}
              >
                Notes Section
              </p>
              <h3 className="mt-1 text-xl font-bold">Add a memo</h3>
              <p
                className={`mt-2 text-sm ${
                  darkMode ? "text-neutral-300" : "text-neutral-600"
                }`}
              >
                Save a note for this month or for the selected date range.
              </p>
            </div>

            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Write your note here..."
              className={`min-h-[120px] w-full rounded-2xl border p-4 text-sm outline-none transition ${
                darkMode
                  ? "border-neutral-600 bg-neutral-900 text-white focus:border-neutral-400"
                  : "border-neutral-300 bg-neutral-50 text-neutral-900 focus:border-neutral-500"
              }`}
            />

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p
                className={`text-sm ${
                  darkMode ? "text-neutral-300" : "text-neutral-600"
                }`}
              >
                Note for:{" "}
                <span className="font-semibold">{selectedRangeLabel}</span>
              </p>

              <button
                onClick={handleSaveNote}
                className="rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800"
              >
                Save Note
              </button>
            </div>

            <div className="mt-6">
              <h4 className="text-sm font-bold">
                Saved Notes ({monthNotes.length})
              </h4>

              <div className="mt-3 space-y-3">
                {monthNotes.length === 0 ? (
                  <div
                    className={`rounded-2xl border border-dashed p-4 text-sm ${
                      darkMode
                        ? "border-neutral-600 text-neutral-400"
                        : "border-neutral-300 text-neutral-500"
                    }`}
                  >
                    No notes saved for this month yet.
                  </div>
                ) : (
                  monthNotes.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-2xl border p-4 ${
                        darkMode
                          ? "border-neutral-700 bg-neutral-900"
                          : "border-neutral-200 bg-neutral-50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p
                            className={`text-xs font-semibold uppercase tracking-wide ${
                              darkMode ? "text-neutral-400" : "text-neutral-500"
                            }`}
                          >
                            {item.rangeLabel}
                          </p>
                          <p className="mt-2 text-sm">{item.text}</p>
                          <p
                            className={`mt-2 text-xs ${
                              darkMode ? "text-neutral-400" : "text-neutral-500"
                            }`}
                          >
                            {format(
                              new Date(item.createdAt),
                              "dd MMM yyyy, hh:mm a"
                            )}
                          </p>
                        </div>

                        <button
                          onClick={() => handleDeleteNote(item.id)}
                          className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                            darkMode
                              ? "border border-neutral-600 hover:bg-neutral-700"
                              : "border border-neutral-300 hover:bg-neutral-100"
                          }`}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}