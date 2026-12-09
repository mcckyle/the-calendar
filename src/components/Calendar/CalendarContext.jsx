//Filename: CalendarContext.jsx
//Author: Kyle McColgan
//Date: 8 December 2026
//Description: This file contains the Calendar context component for the Saint Louis Events React project.

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { createUTCDate, getChicagoDateAnchor, getChicagoWeekStart, isValidDate } from "../../utils/dateHelpers";

export const CalendarContext = createContext(null);
export const useCalendarContext = () => useContext(CalendarContext);

export const CalendarProvider = ({ children, initialDate }) => {
  const [currentDate, setCurrentDate] = useState(() =>
    getChicagoWeekStart(
      isValidDate(initialDate) ? initialDate : new Date()
    )
  );
  const [selectedDate, setSelectedDate] = useState(null);

  const changeWeek = useCallback((offset) => {
    if (!Number.isFinite(offset))
    {
      return;
    }
    const date = getChicagoDateAnchor(currentDate);
    if (!date)
    {
      return;
    }
    date.setUTCDate(date.getUTCDate() + Math.trunc(offset) * 7);
    const nextWeek = getChicagoWeekStart(date);
    if (nextWeek)
    {
      setCurrentDate(nextWeek);
    }
  }, [currentDate]);

  const changeMonth = useCallback((offset) => {
    if (!Number.isFinite(offset))
    {
      return;
    }

    const date = getChicagoDateAnchor(currentDate);
    if (!date)
    {
      return;
    }
    const originalDay = date.getUTCDate();

    //Move to the first day before changing months.
    //This prevents month-end overflow.
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() + Math.trunc(offset));
    const lastDay = createUTCDate(date.getUTCFullYear(), date.getUTCMonth() + 1, 0).getUTCDate();
    date.setUTCDate(Math.min(originalDay, lastDay));
    const nextWeek = getChicagoWeekStart(date);
    if (nextWeek)
    {
      setCurrentDate(nextWeek);
    }
  }, [currentDate]);

  const selectDate = useCallback((value) => {
    if ((value === null) || (value === undefined) || (value === ""))
    {
      return;
    }
    let parsedDate;

    //Preserve date-only values as calendar dates.
    if (typeof value === "string")
    {
      const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);

      if (match)
      {
        parsedDate = createUTCDate(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12);

        //Reject invalid or normalized calendar dates.
        if ((parsedDate.getUTCFullYear() !== Number(match[1])) || (parsedDate.getUTCMonth() !== Number(match[2]) - 1) || (parsedDate.getUTCDate() !== Number(match[3])))
        {
          return;
        }
      }
    }

    //Support Date instances and timestamps.
    if (!parsedDate)
    {
      parsedDate = new Date(value);
    }
    if (!isValidDate(parsedDate))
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
