import { useEffect, useRef, useState } from "react"
import Icon from "./Icon"

export type CalendarProvider = "Google" | "Apple"

type CalendarConnectionDialogProps = {
  provider: CalendarProvider | null
  onSelect: (provider: CalendarProvider | null) => void
  onClose: () => void
  returnFocusTo: HTMLElement | null
}

export default function CalendarConnectionDialog({
  provider,
  onSelect,
  onClose,
  returnFocusTo,
}: CalendarConnectionDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [choosingCalendar, setChoosingCalendar] = useState(false)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const previousFocus = returnFocusTo ?? document.activeElement
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected)
        previousFocus.focus()
    }
  }, [returnFocusTo])

  useEffect(() => {
    titleRef.current?.focus()
  }, [provider, choosingCalendar])

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault()
      onClose()
    } else if (event.key === "Tab") {
      const controls = dialogRef.current?.querySelectorAll<HTMLElement>(
        "button:not([disabled])",
      )
      const first = controls?.[0]
      const last = controls?.[controls.length - 1]
      const hasControlFocus = Array.from(controls ?? []).includes(
        document.activeElement as HTMLElement,
      )
      if (
        !hasControlFocus ||
        (event.shiftKey && document.activeElement === first)
      ) {
        event.preventDefault()
        ;(event.shiftKey ? last : first)?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="calendar-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="calendar-dialog-title"
        ref={dialogRef}
        onKeyDown={handleKeyDown}
      >
        <button
          className="modal-close"
          type="button"
          onClick={onClose}
          aria-label="Close calendar connection"
        >
          <Icon name="x" />
        </button>

        {choosingCalendar ? (
          <div className="calendar-connect">
            <span className="calendar-modal-icon">
              <Icon name="calendar" />
            </span>
            <p className="section-kicker">One last step</p>
            <h2 id="calendar-dialog-title" ref={titleRef} tabIndex={-1}>
              Choose a calendar
            </h2>
            <p>
              Your Google calendars will appear here once account connection is
              available.
            </p>
            {/* TODO: Load calendars from an authorized Google account and connect the selected calendar. */}
            <div className="calendar-options">
              <button className="is-selected" type="button" disabled>
                <span className="calendar-color" />
                <span>
                  <strong>Google Calendar</strong>
                  <small>No calendars available</small>
                </span>
                <Icon name="chevron" />
              </button>
            </div>
            <button
              className="primary-button calendar-confirm"
              type="button"
              disabled
            >
              Connect selected calendar <Icon name="arrow" />
            </button>
            <button
              className="text-button calendar-back"
              type="button"
              onClick={() => setChoosingCalendar(false)}
            >
              Back
            </button>
          </div>
        ) : provider ? (
          <div className="calendar-connected">
            <span className="success-icon">
              <Icon name="calendar" />
            </span>
            <p className="section-kicker">Calendar preference</p>
            <h2 id="calendar-dialog-title" ref={titleRef} tabIndex={-1}>
              {provider} Calendar selected.
            </h2>
            <p>
              Calendar syncing is unavailable. You can add individual events to
              Google Calendar from their event details.
            </p>
            {provider === "Google" && (
              <div className="calendar-sync-actions">
                <button
                  className="text-button"
                  type="button"
                  onClick={() => setChoosingCalendar(true)}
                >
                  Choose a calendar
                </button>
                {/* TODO: Enable manual sync once a Google calendar is connected and imports are supported. */}
                <button className="primary-button" type="button" disabled>
                  Sync now <Icon name="arrow" />
                </button>
              </div>
            )}
            <button className="primary-button" type="button" onClick={onClose}>
              Start exploring <Icon name="arrow" />
            </button>
            <button
              className="disconnect-button"
              type="button"
              onClick={() => onSelect(null)}
            >
              Disconnect calendar
            </button>
          </div>
        ) : (
          <div className="calendar-connect">
            <span className="calendar-modal-icon">
              <Icon name="calendar" />
            </span>
            <p className="section-kicker">Never miss a local event</p>
            <h2 id="calendar-dialog-title" ref={titleRef} tabIndex={-1}>
              Connect your calendar
            </h2>
            <p>
              Choose a calendar for Easton events. Account syncing is
              unavailable.
            </p>
            <div className="calendar-options">
              {/* TODO: Connect to Google OAuth and load the available calendars after authorization. */}
              <button type="button" onClick={() => onSelect("Google")}>
                <span className="provider-mark google-mark">G</span>
                <span>
                  <strong>Google Calendar</strong>
                  <small>Choose Google Calendar</small>
                </span>
                <Icon name="chevron" />
              </button>
              <button type="button" onClick={() => onSelect("Apple")}>
                <span className="provider-mark apple-mark">A</span>
                <span>
                  <strong>Apple Calendar</strong>
                  <small>Choose Apple Calendar</small>
                </span>
                <Icon name="chevron" />
              </button>
            </div>
            <p className="calendar-note">
              You can add individual events to Google Calendar from their event
              details.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
