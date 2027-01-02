//Filename: App.jsx
//Author: Kyle McColgan
//Date: 1 January 2026
//Description: This file contains the parent component for the Saint Louis Events React project.

import { CalendarProvider } from "./components/Calendar/CalendarContext";
import Calendar from "./components/Calendar/Calendar";

import "./App.css";

const App = () => (
    <CalendarProvider>
      <main className="app">
        <header className="app-hero" aria-labelledby="app-title">
          <div className="app-hero-copy">
            <p className="app-hero-eyebrow">
              Saint Louis, Missouri
              <span aria-hidden="true"> · </span>
              Weekly Guide
            </p>
            <h1 className="app-hero-title" id="app-title">
              Saint Louis <span>Events</span>
            </h1>
            <p className="app-hero-tagline" id="app-description">
              Discover music, art, festivals, food, and community life across STL.
            </p>
          </div>
        </header>

        <section
          className="calendar-shell"
          aria-label="Saint Louis events calendar"
          aria-describedby="app-description"
        >
          <Calendar />
        </section>
      </main>
    </CalendarProvider>
);

export default App;
