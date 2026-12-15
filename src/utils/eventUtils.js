//Filename: eventUtils.js
//Author: Kyle McColgan
//Date: 14 December 2026
//Description: This file contains Calendar-related helper functions for the Saint Louis Events React project.

import { CHICAGO_TIME_ZONE, chicagoWallTimeToDate, getChicagoDateTimeParts, isValidDate } from "./dateHelpers";

const EVENT_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: CHICAGO_TIME_ZONE,
});
const EVENT_TIME_FORMATTER = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: CHICAGO_TIME_ZONE,
});

export const isValidEventDate = isValidDate;
export const formatEventDate = (value) =>
{
    if (!isValidDate(value))
    {
        return null;
    }

    return EVENT_DATE_FORMATTER.format(value);
};
export const formatTime = (date) => {
    if (!isValidDate(date))
    {
        return null;
    }

    return EVENT_TIME_FORMATTER.format(date);
};
export const formatEventTimeRange = (startTime, endTime, allDay) =>
{
    if (allDay)
    {
        return "All Day";
    }

    const start = formatTime(startTime ? new Date(startTime) : null);

    if (!start)
    {
        return null;
    }

    const end = formatTime(endTime ? new Date(endTime) : null);

    return end ? `${start} - ${end}` : start;
};

export const formatVenue = ({
    venueName,
    venueAddress,
    venueCity,
    venueState
} = {}) => {
  return [venueName, venueAddress, venueCity, venueState]
    .filter((value) => typeof value === "string" && value.trim().length > 0)
    .map((value) => value.trim())
    .join(", ");
};

export const hasEventMeta = (dateOrMeta, time, allDay) => {
    if ((dateOrMeta !== null) && (typeof dateOrMeta === "object") && (!(dateOrMeta instanceof Date)))
    {
        return Boolean(dateOrMeta.date || dateOrMeta.time || dateOrMeta.allDay);
    }

    return Boolean(dateOrMeta || time || allDay);
};

export const convertTo12HourFormat = (time) => {
    if ((typeof time !== "string") || (!time.trim()))
    {
        return "";
    }

    const match = time.trim().match(/^(\d{1,2}):(\d{2})$/);

    if (!match)
    {
        return "";
    }

    const hour = Number(match[1]);
    const minute = Number(match[2]);

    if ((hour < 0) || (hour > 23) || (minute < 0) || (minute > 59))
    {
        return "";
    }

    const adjustedHour = hour % 12 || 12; // Convert hour to 12-hour format.
    const modifier = hour >= 12 ? "PM" : "AM";
    return `${adjustedHour}:${String(minute).padStart(2, "0")}${modifier}`;
};

//Parse a 12-hour clock value into Chicago-local time.
const parseTime = (time) => {
    if (typeof time !== "string")
    {
        return null;
    }

    const match = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

    if (!match)
    {
        return null;
    }

    let hour = Number(match[1]);
    const minute = Number(match[2]);
    const modifier = match[3].toUpperCase();

    if ((hour < 1) || (hour > 12) || (minute < 0) || (minute > 59))
    {
        return null;
    }

    if ((modifier === "PM") && (hour !== 12))
    {
        hour += 12;
    }
    else if ((modifier === "AM") && (hour === 12))
    {
        hour = 0;
    }

    return { hour, minute };
};

// Helper function to parse 12-hour time into a Date object.
export const parseEventTime = (date, time) => {
    if ((typeof date !== "string") || (typeof time !== "string"))
    {
        return null;
    }

    const dateMatch = date.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const parsedTime = parseTime(time);

    if ((!dateMatch) || (!parsedTime))
    {
        return null;
    }

    const [, year, month, day] = dateMatch;

    return chicagoWallTimeToDate(Number(year), Number(month), Number(day), parsedTime.hour, parsedTime.minute);
};

// *** Legacy normalizeEvents for events.json events. ***
// export const normalizeEvents = (events) =>
// events.map((event) => {
//     const date = event.date || "";
//     const allDay = event.allDay ?? (!event.startTime && !event.endTime);
//
//     // If it's an all-day event, no need to parse startTime or endTime.
//     const startTimeDate = !allDay && event.startTime ? parseEventTime(date, event.startTime) : null;
//     const endTimeDate = !allDay && event.endTime ? parseEventTime(date, event.endTime) : null;
//
//     // Log invalid date warnings.
//     if (!allDay && (!startTimeDate || isNaN(startTimeDate)))
//     {
//         console.error("Invalid Date created for event:", event);
//     }
//
//     return {
//         id: event.id,
//         title: event.title || "Untitled Event",
//         date: date, // Keep the raw date string.
//         startTime: startTimeDate,
//         endTime: endTimeDate,
//         allDay: allDay, // Explicitly mark allDay.
//     };
// });

// *** New Updated normalizeEvents for the Ticketmaster API. ***
// export function normalizeEvents(events)
// {
//     return events.map(event => {
//         const startTime = event.dates?.start?.dateTime
//           ? new Date(event.dates.start.dateTime)
//           : null;
//
//         return {
//             id: event.id,
//             title: event.name,
//             venue: event._embedded?.venues?.[0]?.name ?? "Unknown venue",
//             city: event._embedded?.venues?.[0]?.city?.name ?? "Unknown city",
//             startTime: startTime,
//             date: startTime ? startTime.toDateString() : null,
//             time: startTime ? startTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : null
//         };
//     }).filter(e => e.startTime !== null);
// }

//Compare two instants using their Chicago-local dates.
const isSameChicagoDay = (first, second) =>
{
    const firstParts = getChicagoDateTimeParts(first);
    const secondParts = getChicagoDateTimeParts(second);

    if ((!firstParts) || (!secondParts))
    {
        return false;
    }

    return (
        firstParts.year === secondParts.year &&
        firstParts.month === secondParts.month &&
        firstParts.day === secondParts.day
    );
};

export const filterEventsByDay = (events, day) => {
    if ((!Array.isArray(events)) || (!isValidDate(day)))
    {
        return []; // Guard against invalid input...
    }

    return events.filter((event) =>
      isSameChicagoDay(event?.startTime, day)
    );
};

export const groupEventsByHour = (day, events) => {
    const eventsByHour = Array.from({ length: 24 }, () => []); // Create 24 independent arrays.

    if ((!isValidDate(day)) || (!Array.isArray(events)))
    {
        return eventsByHour;
    }

    const target = getChicagoDateTimeParts(day);

    if (!target)
    {
        return eventsByHour;
    }

    for (const event of events)
    {
        const start = getChicagoDateTimeParts(event?.startTime);
        if ((!start) ||
            (start.year !== target.year) ||
            (start.month !== target.month) ||
            (start.day !== target.day))
        {
            continue;
        }

        eventsByHour[start.hour].push(event); // Add event to the correct hour.
    }

    return eventsByHour;
};
