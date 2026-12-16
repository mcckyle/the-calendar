[![CI](https://github.com/mcckyle/the-calendar/actions/workflows/main.yml/badge.svg)](https://github.com/mcckyle/the-calendar/actions/workflows/main.yml)
[![License](https://img.shields.io/badge/License-MIT-blue)](./LICENSE)
# Saint Louis Events

A modern, accessible weekly calendar for discovering events across Saint Louis.

**View the live application:** https://mcckyle.github.io/the-calendar/

Saint Louis Events brings local events together in a focused weekly calendar, making it easy to
explore what's happening by day and time.

## Preview

![Saint Louis Events calendar](./public/images/Screenshot_20261215_200541.png)

## Features

- **Weekly calendar** - Browse a complete seven-day view of local events.
- **Week navigation** - Move between weeks to explore upcoming events.
- **Hourly organization** - View events within their corresponding time slots.
- **Event details** - Explore event dates, times, descriptions, venues, and external listings.
- **Accessible interactions** - Semantic HTML, keyboard interaction, focus management, ARIA labeling, and reduced-motion support. 
- **Client-side caching** - Retain recently requested event data in memory.
- **Adjacent-week prefetching** - Load neighboring weeks to improve navigation responsiveness.

## Technology

| Area | Technology |
| --- | --- |
| Frontend | [React](https://react.dev/) |
| Build tool | [Vite](https://vite.dev/) |
| Styling | CSS |
| Event data | [Ticketmaster Discovery API](https://developer.ticketmaster.com/products-and-docs/apis/discovery-api/v2/) |
| Backend | [Spring Boot](https://spring.io/) |
| Backend caching | Caffeine |
| Testing | Vitest and React Testing Library |

## Architecture

The frontend communicates with a dedicated Spring Boot backend rather than accessing
Ticketmaster directly.

```text
┌─────────────────────────┐
│   Saint Louis Events    │
│      React / Vite       │
└────────────┬────────────┘
             │
             │ GET /api/events
             ▼
┌─────────────────────────┐
│    Spring Boot API      │
│      Event Proxy        │
└────────────┬────────────┘
             │
             │ Cached requests
             ▼
┌─────────────────────────┐
│ Ticketmaster Discovery  │
│          API            │
└─────────────────────────┘
```

This architecture keeps the Ticketmaster API key on the server and out of the browser.

**Backend repository**: [mcckyle/calendar-backend](https://github.com/mcckyle/calendar-backend)

## Getting Started

### Prerequisites

- Node.js and npm
- Access to the Saint Louis Events backend

### Installation

Clone the repository and install its dependencies:
   ```bash
   git clone https://github.com/mcckyle/the-calendar.git
   cd the-calendar
   npm install
   ```

Start the development server:
   ```bash
   npm run dev
   ```
   
The application will be available at:
   ```bash
   http://localhost:5173/the-calendar/
   ```
   
## Project Structure

```
the-calendar/
├── .git/                  # Git version control directory.
├── .github/               
│   └── workflows/
│       └── main.yml
│
├── public/                # Demo screenshots folder.
│   └── images/
│
├── src/                   # Source code for the React app.
│   ├── components/        # Reusable UI components.
│   │   ├── Calendar/
│   │   │   ├── Calendar.jsx
│   │   │   ├── Calendar.css
│   │   │   └── CalendarContext.jsx
│   │   │
│   │   ├── WeekNavigation/
│   │   │   ├── WeekNavigation.jsx
│   │   │   └── WeekNavigation.css
│   │   │
│   │   ├── DaysOfWeek/
│   │   │   ├── DaysOfWeek.jsx
│   │   │   └── DaysOfWeek.css
│   │   │
│   │   ├── WeekDayColumn/
│   │   │   ├── WeekDayColumn.jsx
│   │   │   └── WeekDayColumn.css
│   │   │
│   │   ├── TimeSlot/
│   │   │   ├── TimeSlot.jsx
│   │   │   └── TimeSlot.css
│   │   │ 
│   │   ├── EventChip/
│   │   │   ├── EventChip.jsx
│   │   │   └── EventChip.css
│   │   │
│   │   ├── EventPanel/
│   │   │   ├── EventPanel.jsx
│   │   │   └── EventPanel.css
│   │   │
│   │   └── EventCard/
│   │       ├── EventCard.jsx
│   │       └── EventCard.css
│   │
│   ├── data/              # events.json data.
│   ├── hooks/             # Custom hooks and API call.
│   ├── utils/             # Calendar formatting helper functions.
│   ├── App.jsx
│   ├── App.css
│   ├── main.jsx
│   └── index.css          # Global styles.
│
├── __tests__/             # Unit tests.
│   ├── Calendar.test.jsx
│   ├── CalendarContext.test.jsx
│   ├── WeekNavigation.test.jsx
│   ├── DaysOfWeek.test.jsx
│   ├── WeekDayColumn.test.jsx
│   ├── TimeSlot.test.jsx
│   ├── EventPanel.test.jsx
│   └── EventCard.test.jsx
│
├── .gitignore            # Files and directories to ignore in Git.
├── eslint.config.js
├── vite.config.js
├── index.html
├── package-lock.json
├── package.json          # Project metadata and dependencies.
├── LICENSE
└── README.md             # Project documentation.
```

## Design Principles

The project emphasizes:

- **Clarity** - Present event information in an easy-to-understand format.
- **Accessibility** - Support keyboard navigation and assistive technologies.
- **Responsiveness** - Maintain a useful experience across screen sizes.
- **Performance** - Use caching and prefetching to reduce unnecessary requests.

## Roadmap

Potential areas of future development include:

- Additional event data sources.
- Improved event discovery and filtering.
- Additional calendar views.
- Better mobile interactions.
- More user-oriented event features.

## Contributing

Contributions and suggestions are welcome.

1. Fork the repository.
2. Create a branch for your changes.
3. Implement and test your changes.
4. Commit with a clear, descriptive message.
5. Open a pull request explaining your contribution.

For bugs or smaller suggestions, feel free to open an issue.

## License

Saint Louis Events is distributed under the [MIT LICENSE](./LICENSE).

## Acknowledgements

- **React** and **Vite** for the frontend development ecosystem.
- **Ticketmaster** for providing event data through its Discovery API.
- **The open-source community** for the tools and resources that support this project.
- **The Saint Louis community** for inspiring the project and providing a wealth of cultural and community events that enabled the project and its content.
