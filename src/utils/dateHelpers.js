//Filename: dateHelpers.js
//Author: Kyle McColgan
//Date: 14 December 2026
//Description: This file contains some helper functions for the Saint Louis Events calendar project.

export const CHICAGO_TIME_ZONE = "America/Chicago";

const WEEKDAY_FORMATTER = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  timeZone: "UTC",
});

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});
const CHICAGO_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: CHICAGO_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const CHICAGO_DATE_TIME_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: CHICAGO_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

export const MONTH_YEAR_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export const DAY_FORMATTER = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

export const isValidDate = (date) =>
  date instanceof Date && Number.isFinite(date.getTime());

//Construct a UTC date without Date.UTC's special handling of years 0-99.
//Month follows JavaScript's zero-based convention.
export const createUTCDate = (year, monthIndex, day, hour = 0, minute = 0, second = 0) => {
  const date = new Date(0);
  date.setUTCHours(hour, minute, second, 0);
  date.setUTCFullYear(year, monthIndex, day);
  return date;
};

const getDateParts = (formatter, date) => {
  if (!isValidDate(date))
  {
    return null;
  }

  return Object.fromEntries(
    formatter.formatToParts(date).map(({ type, value }) => [
      type,
      value,
    ])
  );
};

//Return Chicago-local date and time components.
export const getChicagoDateTimeParts = (date) => {
  const parts = getDateParts(CHICAGO_DATE_TIME_FORMATTER, date);

  if (!parts)
  {
    return null;
  }

  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
};

export const getChicagoISODate = (date = new Date()) => {
  const parts = getDateParts(CHICAGO_DATE_FORMATTER, date);
  if (!parts)
  {
    return "";
  }

  return [
    parts.year.padStart(4, "0"),
    parts.month.padStart(2, "0"),
    parts.day.padStart(2, "0"),
  ].join("-");
};

//Convert a Chicago-local wall-clock time into its UTC instant.
//The iterative correction accounts for CST/CDT automatically.
//Nonexistent local times during spring DST transitions are rejected.
//During an ambiguous fall-back hour, this implementation
//resolves to the later matching instant (standard time).
export const chicagoWallTimeToDate = (year, month, day, hour = 0, minute = 0, second = 0) => {
  const values = [year, month, day, hour, minute, second];
  if (!values.every(Number.isInteger))
  {
    return null;
  }

  if ((month < 1) || (month > 12) || (day < 1) || (hour < 0) || (hour > 23) || (minute < 0) || (minute > 59) || (second < 0) || (second > 59))
  {
    return null;
  }

  const target = createUTCDate(year, month - 1, day, hour, minute, second);

  //Reject invalid or normalized calendar dates.
  if ((target.getUTCFullYear() !== year) || (target.getUTCMonth() !== month - 1) || (target.getUTCDate() !== day))
  {
    return null;
  }

  const targetTimestamp = target.getTime();

  if (!Number.isFinite(targetTimestamp))
  {
    return null;
  }

  let result = new Date(targetTimestamp);

  //Correct the candidate against actual Chicago wall time.
  for (let attempt = 0; attempt < 4; attempt += 1)
  {
    const parts = getChicagoDateTimeParts(result);
    if (!parts)
    {
      return null;
    }

    const represented = createUTCDate(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second
    );

    const difference = targetTimestamp - represented.getTime();

    if (difference === 0)
    {
      break;
    }

    result = new Date(result.getTime() + difference);
  }

  //Verify that the resulting instant represents...
  //...the exact requested Chicago-local wall time.
  const actual = getChicagoDateTimeParts(result);
  const matchesTarget =
    actual?.year === year &&
    actual?.month === month &&
    actual?.day === day &&
    actual?.hour === hour &&
    actual?.minute === minute &&
    actual?.second === second;

  return matchesTarget ? result : null;
};

//Represent a Chicago calendar date independently of its UTC offset.
//Noon UTC avoids crossing into an adjacent Chicago calendar date.
export const getChicagoDateAnchor = (date) => {
  const parts = getChicagoDateTimeParts(date);
  if (!parts)
  {
    return null;
  }

  return createUTCDate(
    parts.year,
    parts.month - 1,
    parts.day,
    12
  );
};

//Return the UTC instant corresponding to Sunday at midnight in America/Chicago.
export const getChicagoWeekStart = (date = new Date()) => {
  const parts = getChicagoDateTimeParts(date);
  if (!parts)
  {
    return null;
  }

  const calendarDate = createUTCDate(
    parts.year,
    parts.month - 1,
    parts.day
  );
  calendarDate.setUTCDate(calendarDate.getUTCDate() - calendarDate.getUTCDay());

  return chicagoWallTimeToDate(calendarDate.getUTCFullYear(), calendarDate.getUTCMonth() + 1, calendarDate.getUTCDate());
};

//Month is zero-based.
export const getFirstDayOfMonth = (year, month) => {
  return createUTCDate(year, month, 1).getUTCDay();
};

//Month is zero-based.
export const getTotalDaysInMonth = (year, month) => {
  return createUTCDate(year, month + 1, 0).getUTCDate();
};

export const formatToISODate = (year, month, day) => {
  const date = createUTCDate(year, month, day);

  return [
    String(date.getUTCFullYear()).padStart(4, "0"),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("-");
};

export const weekdayFormatter = (date) => {
  return isValidDate(date) ? WEEKDAY_FORMATTER.format(date) : "";
};

export const dateFormatter = (date) => {
  return isValidDate(date) ? DATE_FORMATTER.format(date) : "";
};
