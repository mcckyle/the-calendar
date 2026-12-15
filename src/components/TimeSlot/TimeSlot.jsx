//Filename: TimeSlot.jsx
//Author: Kyle McColgan
//Date: 14 December 2026
//Description: This file contains the individual time slots for the Saint Louis Events project.

import EventChip from "../EventChip/EventChip.jsx";
import "./TimeSlot.css";

const TimeSlot = ({ hour, label, events = [], onEventClick, dayISO }) =>
{
  const labelId = `time-${dayISO}-${hour}`;
  const hasEvents = events.length > 0;
  const timeValue = `${String(hour).padStart(2, "0")}:00`;
  const eventLabel = hasEvents
    ? `${events.length} ${events.length === 1 ? "event" : "events"}`
    : "No scheduled events";

  return (
    <div
      className="time-slot"
      role="group"
      aria-labelledby={labelId}
    >
      <time
        id={labelId}
        className="time-label"
        dateTime={timeValue}
      >
        {label}
      </time>
      <div
        className="slot-events"
        role={hasEvents ? "list" : "group"}
        aria-label={eventLabel}
      >
        {events.map((event) => (
          <div key={event.id} role="listitem">
            <EventChip event={event} onClick={onEventClick} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default TimeSlot;
