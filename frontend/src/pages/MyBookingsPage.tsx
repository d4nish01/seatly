import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../api";
import { Booking, Event } from "../types";
import { useAuth } from "../context/AuthContext";

import {
    errorMessage,
    formatDate,
    formatPrice,
    isPast
} from "../utils";

export default function MyBookingsPage() {
    const { session } = useAuth();
    const token = session?.token ?? "";

    const [bookings, setBookings] = useState<Booking[]>([]);
    const [events, setEvents] = useState<Record<string, Event>>({});
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState<string | null>(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const requestId = useRef(0);

    async function load() {
        const id = ++requestId.current;

        setLoading(true);
        setError("");

        try {
            const [bookingList, eventList] = await Promise.all([
                api.listBookings(token),
                api.listEvents(token)
            ]);

            if (id !== requestId.current) {
                return;
            }

            const lookup: Record<string, Event> = {};

            for (const event of eventList) {
                lookup[event.id] = event;
            }

            setBookings(bookingList);
            setEvents(lookup);
        } catch (err) {
            if (id === requestId.current) {
                setError(errorMessage(err));
            }
        } finally {
            if (id === requestId.current) {
                setLoading(false);
            }
        }
    }

    useEffect(() => {
        void load();

        return () => {
            requestId.current++;
        };
    }, [token]);

    async function cancel(booking: Booking) {
        if (cancelling) {
            return;
        }

        const confirmed = window.confirm(
            "Cancel this booking? Your tickets will be released."
        );

        if (!confirmed) {
            return;
        }

        setCancelling(booking.id);
        setError("");
        setSuccess("");

        try {
            const updated = await api.cancelBooking(
                token,
                booking.id
            );

            setBookings(current =>
                current.map(item =>
                    item.id === updated.id ? updated : item
                )
            );

            setSuccess("Booking cancelled successfully.");
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setCancelling(null);
        }
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-bold">
                        My bookings
                    </h1>

                    <p className="mt-2 text-slate-600">
                        View your reservations and booking history.
                    </p>
                </div>

                <button
                    className="btn-secondary"
                    onClick={() => void load()}
                    disabled={loading || cancelling !== null}
                >
                    Refresh
                </button>
            </div>

            {error && (
                <div role="alert" className="error">{error}</div>
            )}

            {success && (
                <div role="status" className="success">{success}</div>
            )}

            {loading ? (
                <p role="status" className="py-12 text-center text-slate-500">
                    Loading bookings...
                </p>
            ) : bookings.length === 0 ? (
                <div className="panel py-12 text-center">
                    <h2 className="text-lg font-semibold">
                        No bookings yet
                    </h2>

                    <Link to="/events" className="btn mt-4">
                        Discover events
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {bookings.map(booking => {
                        const event = events[booking.eventId];

                        const canCancel =
                            booking.status === "CONFIRMED"
                            && !!event
                            && !isPast(event.startsAt);

                        return (
                            <article key={booking.id} className="panel">
                                <div className="flex flex-wrap
                                    items-start justify-between gap-3">

                                    <div>
                                        <h2 className="text-xl font-bold">
                                            {event?.name ?? "Event unavailable"}
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-500">
                                            {event?.venue ?? "Venue unavailable"}
                                        </p>
                                    </div>

                                    <span className={
                                        "rounded-full px-3 py-1 text-xs font-semibold " +
                                        (booking.status === "CONFIRMED"
                                            ? "bg-emerald-50 text-emerald-700"
                                            : "bg-slate-100 text-slate-600")
                                    }>
                                        {booking.status}
                                    </span>
                                </div>

                                <dl className="mt-5 grid grid-cols-2
                                    gap-4 text-sm md:grid-cols-4">

                                    <div>
                                        <dt className="text-slate-500">Tickets</dt>
                                        <dd className="font-medium">
                                            {booking.ticketCount}
                                        </dd>
                                    </div>

                                    <div>
                                        <dt className="text-slate-500">Total price</dt>
                                        <dd className="font-medium">
                                            {formatPrice(booking.totalPrice)}
                                        </dd>
                                    </div>

                                    <div>
                                        <dt className="text-slate-500">Booked on</dt>
                                        <dd>{formatDate(booking.bookedAt)}</dd>
                                    </div>

                                    <div>
                                        <dt className="text-slate-500">Event starts</dt>
                                        <dd>
                                            {event
                                                ? formatDate(event.startsAt)
                                                : "Unavailable"}
                                        </dd>
                                    </div>
                                </dl>

                                <div className="mt-5 flex flex-wrap
                                    items-center justify-between gap-3 border-t pt-4">

                                    <p className="break-all text-xs text-slate-500">
                                        Booking ID: {booking.id}
                                    </p>

                                    {booking.status === "CANCELLED" ? (
                                        <span className="text-sm text-slate-500">
                                            Cancelled
                                        </span>
                                    ) : (
                                        <button
                                            className="btn-danger"
                                            disabled={!canCancel || cancelling !== null}
                                            onClick={() => void cancel(booking)}
                                        >
                                            {cancelling === booking.id
                                                ? "Cancelling..."
                                                : !canCancel
                                                    ? "Cancellation unavailable"
                                                    : "Cancel booking"}
                                        </button>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
