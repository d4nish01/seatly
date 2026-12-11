import { Event } from "../types";
import { formatDate, formatPrice, isPast } from "../utils";

interface Props {
    event: Event;
    onBook: (event: Event) => void;
}

export default function EventCard({ event, onBook }: Props) {
    const past = isPast(event.startsAt);
    const soldOut = event.availableSeats === 0;

    return (
        <article className="panel flex flex-col">
            <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-blue-50 px-3
                    py-1 text-xs font-medium text-blue-700">
                    {event.category}
                </span>

                <span className="text-xs text-slate-500">
                    {event.code}
                </span>
            </div>

            <h2 className="mt-4 break-words text-xl font-bold">
                {event.name}
            </h2>

            <div className="mt-3 space-y-2 text-sm text-slate-600">
                <p>Venue: {event.venue}</p>
                <p>Date: {formatDate(event.startsAt)}</p>

                <p className={
                    soldOut ? "text-red-600" : "text-emerald-700"
                }>
                    {event.availableSeats} seats available
                </p>
            </div>

            <div className="mt-auto pt-5">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <p className="text-xl font-bold">
                            {formatPrice(event.price)}
                        </p>

                        <p className="text-xs text-slate-500">
                            Per ticket
                        </p>
                    </div>

                    <button
                        className="btn"
                        onClick={() => onBook(event)}
                        disabled={past || soldOut}
                    >
                        {past
                            ? "Event started"
                            : soldOut
                                ? "Sold out"
                                : "Book tickets"}
                    </button>
                </div>
            </div>
        </article>
    );
}
