//Filename: EventPanel.jsx
//Author: Kyle McColgan
//Date: 14 December 2026
//Description: This file contains the event modal for the Saint Louis Events project.

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import EventCard from "../EventCard/EventCard.jsx";
import "./EventPanel.css";

const FOCUSABLE_ELEMENTS = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "object",
  "embed",
  "summary",
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

const EventPanel = ({ selectedEvent, onClose }) => {
  const panelRef = useRef(null);
  const descriptionId = useId();
  const previousFocusRef = useRef(null);
  const isOpen = Boolean(selectedEvent);

  //Focus the panel when it opens & handle Escape key...
  useEffect(() =>
  {
    const panel = panelRef.current;

    if ((!isOpen) || (!panel))
    {
      return undefined;
    }

    const appRoot = document.getElementById("root");
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    //Keep the application's original accessibility state.
    const previousAriaHidden = appRoot?.getAttribute("aria-hidden");
    const previousInert = appRoot?.inert;

    //Prevent background scrolling and interaction.
    document.body.style.overflow = "hidden";

    if (appRoot)
    {
      appRoot.setAttribute("aria-hidden", "true");
      appRoot.inert = true;
    }

    //Move focus into the dialog.
    panel.focus();

    //Close on Escape.
    const handleKeyDown = (event) =>
    {
      if (event.key === "Escape")
      {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab")
      {
        return;
      }

      const focusableElements = [
        ...panel.querySelectorAll(FOCUSABLE_ELEMENTS),
      ].filter((element) => {
        return (
          !element.disabled &&
          element.getAttribute("aria-disabled") !== "true" &&
          !element.closest("[hidden], [inert], [aria-hidden='true']") &&
          element.getClientRects().length > 0
        );
      });

      if (focusableElements.length === 0)
      {
        event.preventDefault();
        panel.focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement;

      if ((event.shiftKey) && ((activeElement === firstElement) || (activeElement === panel)))
      {
        event.preventDefault();
        lastElement.focus();
      }
      else if ((!event.shiftKey) && ((activeElement === lastElement) || (!panel.contains(activeElement))))
      {
        event.preventDefault();
        firstElement.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () =>
    {
      window.removeEventListener("keydown", handleKeyDown);

      //Restore the application's original state.
      document.body.style.overflow = previousOverflow;

      if (appRoot)
      {
        if (previousAriaHidden === null)
        {
          appRoot.removeAttribute("aria-hidden");
        }
        else
        {
          appRoot.setAttribute("aria-hidden", previousAriaHidden);
        }

        appRoot.inert = previousInert;
      }

      //Restore focus to the event that opened the panel.
      if ((previousFocus instanceof HTMLElement) && (previousFocus.isConnected))
      {
        previousFocus.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!selectedEvent)
  {
    return null;
  }

  //Render the EventCard component for the selected event...
  return createPortal(
    <div className="event-modal-root">
      <button
        type="button"
        className="event-overlay"
        aria-label="Close event details overlay"
        tabIndex={-1}
        onClick={onClose}
      />

      <aside
        ref={panelRef}
        className="event-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-panel-title"
        aria-describedby={descriptionId}
        tabIndex={-1}
      >
        <header className="event-panel-header">
          <h2 id="event-panel-title" className="event-panel-title">
            Event details
          </h2>
          <button
            type="button"
            className="close-button"
            aria-label="Close event details button"
            onClick={onClose}
          >
            <span aria-hidden="true">✕</span>
          </button>
        </header>

        <div id={descriptionId} className="event-panel-body">
          <EventCard {...selectedEvent} />
        </div>
      </aside>
    </div>,
  document.body
  );
};

export default EventPanel;
