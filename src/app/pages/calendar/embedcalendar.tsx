"use client";

import { useEffect, useState } from "react";
import "./calendar.css";

export default function CalendarEmbed({
  calendarId = "f053152a50b51df2648bfbbc7c0eecee40d26e5a329ba6d64d2b4126cdbf0069@group.calendar.google.com",
  title = "Calendar",
  height = 700,
  timeZone = "America/New_York",
  mode = "WEEK",
}: {
  calendarId?: string;
  title?: string;
  height?: number;
  timeZone?: string;
  mode?: "WEEK" | "MONTH" | "AGENDA";
}) {
  const [resolvedMode, setResolvedMode] = useState(mode);

  useEffect(() => {
    const updateMode = () => {
      setResolvedMode(window.innerWidth < 768 ? "AGENDA" : mode);
    };
    updateMode();
    window.addEventListener("resize", updateMode);
    return () => window.removeEventListener("resize", updateMode);
  }, [mode]);

  const params = new URLSearchParams({
    src: calendarId,
    ctz: timeZone,
    mode: resolvedMode,
    showTitle: "0",
    showNav: "1",
    showDate: "1",
    showTabs: "0",
    showCalendars: "0",
    showPrint: "0",
  });
  const src = `https://calendar.google.com/calendar/embed?${params.toString()}`;

  return (
    <iframe
      className="calendar-style"
      title={title}
      src={src}
      style={{ border: 0, width: "100%", height }}
      loading="lazy"
    />
  );
}
