//Filename: CalendarContext.jsx
//Author: Kyle McColgan
//Date: 14 December 2026
//Description: This file contains the Calendar context component for the Saint Louis Events React project.

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { createUTCDate, getChicagoDateAnchor, getChicagoWeekStart, isValidDate } from "../../utils/dateHelpers";

export const CalendarContext = createContext(null);
export const useCalendarContext = () => useContext(CalendarContext);

//Normalize supported date inputs without changing date-only semantics.
const parseCalendarDate = (value) =>
{
  if ((value === null) || (value === undefined) || (value === ""))
  {
    return null;
  }

  let date;

  if (typeof value === "string")
  {
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (match)
    {
      const [, year, month, day] = match;
      date = createUTCDate(Number(year), Number(month) - 1, Number(day), 12);

      //Reject dates that JavaScript would otherwise normalize.
      if ((date.getUTCFullYear() !== Number(year)) || (date.getUTCMonth() !== Number(month) - 1) || (date.getUTCDate() !== Number(day)))
      {
        return null;
      }
    }
    else
    {
      date = new Date(value);
    }
  }
  else if ((value instanceof Date) || (typeof value === "number"))
  {
    date = new Date(value);
  }
  else
  {
    return null;
  }

  return isValidDate(date) ? date : null;
};

export const CalendarProvider = ({ children, initialDate }) => {
  const [currentDate, setCurrentDate] = useState(() =>
    getChicagoWeekStart(
      isValidDate(initialDate) ? initialDate : new Date()
    )
  );
  const [selectedDate, setSelectedDate] = useState(null);

  //Navigate between calendar weeks.
  const changeWeek = useCallback((offset) => {
    if (!Number.isFinite(offset))
    {
      return;
    }
    setCurrentDate((current) =>
    {
      const date = getChicagoDateAnchor(current);

      if (!date)
      {
        return current;
      }

      date.setUTCDate(date.getUTCDate() + Math.trunc(offset) * 7);
      return getChicagoWeekStart(date) ?? current;
    });
  }, []);

  //Navigate between calendar months.
  const changeMonth = useCallback((offset) => {
    if (!Number.isFinite(offset))
    {
      return;
    }

    setCurrentDate((current) =>
    {
      const date = getChicagoDateAnchor(current);

      if (!date)
      {
        return current;
      }

      const originalDay = date.getUTCDate();

      //Avoid overflowing into the following month.
      date.setUTCDate(1);
      date.setUTCMonth(date.getUTCMonth() + Math.trunc(offset));

      const lastDay = createUTCDate(date.getUTCFullYear(), date.getUTCMonth() + 1, 0).getUTCDate();
      date.setUTCDate(Math.min(originalDay, lastDay));
      return getChicagoWeekStart(date) ?? current;
    });
  }, []);

  //Select a Chicago-local calendar date.
  const selectDate = useCallback((value) =>
  {
    const parsedDate = parseCalendarDate(value);
    if (!parsedDate)
    {
      return;
    }

    const selected = getChicagoDateAnchor(parsedDate);
    if (selected)
    {
      setSelectedDate(selected);
    }
  }, []);

  const value = useMemo(() => ({
    currentDate,
    selectedDate,
    changeMonth,
    changeWeek,
    selectDate,
  }), [
    currentDate,
    selectedDate,
    changeMonth,
    changeWeek,
    selectDate,
  ]);

  return (
    <CalendarContext.Provider value={value}>
      {children}
    </CalendarContext.Provider>
  );
};
