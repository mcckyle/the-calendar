//Filename: WeekNavigation.jsx
//Author: Kyle McColgan
//Date: 14 December 2026
//Description: This file contains the week navigation functionality for the Saint Louis Events project.

import { useCalendarContext } from "../Calendar/CalendarContext.jsx";
import { MONTH_YEAR_FORMATTER } from "../../utils/dateHelpers";
import "./WeekNavigation.css";

const WeekNavigation = () => {
  const { currentDate, changeWeek } = useCalendarContext();
  const monthYear = MONTH_YEAR_FORMATTER.format(currentDate);
  const isoDate = currentDate.toISOString().slice(0, 10);

  return (
    <nav className="week-navigation" aria-label="Calendar week navigation">
      <button
        type="button"
        className="week-nav-button"
        aria-label="Previous week"
        title="Previous week"
        onClick={() => changeWeek(-1)}
      >
        <span aria-hidden="true">←</span>
      </button>

      <time
        className="week-nav-label"
        dateTime={isoDate}
        aria-live="polite"
        aria-atomic="true"
      >
        {monthYear}
      </time>

      <button
        type="button"
        className="week-nav-button"
        aria-label="Next week"
        title="Next week"
        onClick={() => changeWeek(1)}
      >
        <span aria-hidden="true">→</span>
      </button>
    </nav>
  );
};

export default WeekNavigation;
