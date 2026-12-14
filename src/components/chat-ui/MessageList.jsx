import { Fragment, useLayoutEffect, useRef } from "react";
import { clock, dayLabel } from "./time";

const BUBBLES = [["", "w-52"], ["", "w-72"], ["justify-end", "w-60"], ["", "w-40"], ["justify-end", "w-44"]];

const MessageSkeleton = () => (
  <div className="space-y-4" role="status" aria-label="Loading messages">
    {BUBBLES.map(([side, width], i) => (
      <div key={i} className={`flex ${side}`}>
        <span className={`shimmer block h-11 rounded-3xl ${width}`} />
      </div>
    ))}
  </div>
);

/**
 * Scrolls its own box, never the page.
 * messages: [{ id, mine, text, image, date }]
 */
const MessageList = ({ roomKey, loading, messages, empty }) => {
  const box = useRef(null);
  const shownRoom = useRef(null);

  const toBottom = (behavior) =>
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior });

  useLayoutEffect(() => {
    if (loading) return;
    toBottom(shownRoom.current === roomKey ? "smooth" : "instant");
    if (messages.length) shownRoom.current = roomKey;
  }, [messages, loading, roomKey]);

  return (
    <div ref={box} className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-canvas/60 px-4 py-5 lg:px-8">
      {loading ? (
        <MessageSkeleton />
      ) : messages.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center text-center">{empty}</div>
      ) : (
        messages.map((message, i) => {
          const previous = messages[i - 1];
          const next = messages[i + 1];
          const day = dayLabel(message.date);
          const newDay = day && day !== dayLabel(previous?.date);
          const lastOfGroup = !next || next.mine !== message.mine || dayLabel(next.date) !== day;

          return (
            <Fragment key={message.id || i}>
              {newDay && (
                <p className="my-4 flex justify-center">
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-muted shadow-card">{day}</span>
                </p>
              )}
              <div className={`flex ${message.mine ? "justify-end" : "justify-start"} ${lastOfGroup ? "mb-3" : "mb-1"}`}>
                <div className={`flex max-w-[82%] flex-col lg:max-w-[62%] ${message.mine ? "items-end" : "items-start"}`}>
                  {message.image ? (
                    <a href={message.image} target="_blank" rel="noopener noreferrer">
                      <img
                        src={message.image}
                        alt="Shared photo"
                        onLoad={() => toBottom("instant")}
                        className="max-h-64 max-w-[260px] rounded-3xl border border-line object-cover transition hover:opacity-90"
                      />
                    </a>
                  ) : (
                    <div
                      className={`whitespace-pre-wrap rounded-3xl px-4 py-2.5 text-sm leading-relaxed [overflow-wrap:anywhere] ${
                        message.mine
                          ? "bg-gradient-to-br from-brand to-brand-deep text-white"
                          : "bg-white text-ink shadow-card"
                      } ${lastOfGroup ? (message.mine ? "rounded-br-md" : "rounded-bl-md") : ""}`}
                    >
                      {message.text}
                    </div>
                  )}
                  {lastOfGroup && <span className="mt-1 px-2 text-[11px] text-muted">{clock(message.date)}</span>}
                </div>
              </div>
            </Fragment>
          );
        })
      )}
    </div>
  );
};

export default MessageList;
