import { useEffect, useRef, useState } from "react";

import { api } from "../api";
import { Event, Booking, EventFilters } from "../types";
import { useAuth } from "../context/AuthContext";

import SearchFilters from "../components/SearchFilters";
import EventCard from "../components/EventCard";
import BookingDialog from "../components/BookingDialog";

import {
    emptyFilters,
    errorMessage,
    formatPrice
} from "../utils";

export default function EventsPage() {
    const { session } = useAuth();
    const token = session?.token ?? "";

    const [events, setEvents] = useState<Event[]>([]);
    const [filters, setFilters] = useState<EventFilters>({
        ...emptyFilters
    });

    const appliedFilters = useRef<EventFilters | null>(null);
    const requestId = useRef(0);

    const [selected, setSelected] = useState<Event | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function load(search: EventFilters | null) {
        const id = ++requestId.current;

        setLoading(true);
        setError("");

        try {
            const result = search
                ? await api.searchEvents(token, search)
                : await api.listEvents(token);

            if (id === requestId.current) {
                setEvents(result);
                appliedFilters.current = search;
            }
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
        void load(null);

        return () => {
            requestId.current++;
        };
    }, [token]);

    function search() {
        setSuccess("");
        void load({ ...filters });
    }

    function reset() {
        setFilters({ ...emptyFilters });
        setSuccess("");
        void load(null);
    }

    function bookingSucceeded(booking: Booking) {
        setSelected(null);

        setSuccess(
            `Booking confirmed: ${booking.ticketCount} ticket(s), ` +
            `${formatPrice(booking.totalPrice)} total.`
        );

        void load(appliedFilters.current);
    }

    return (
        <section className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">
                    Discover events
                </h1>

                <p className="mt-2 text-slate-600">
                    Find upcoming events and reserve your tickets.
                </p>
            </div>

            <SearchFilters
                filters={filters}
                onChange={setFilters}
                onSearch={search}
                onReset={reset}
                loading={loading}
            />

            {error && (
                <div className="error" role="alert">
                    {error}
                </div>
            )}

            {success && (
                <div className="success" role="status">
                    {success}
                </div>
            )}

            {loading ? (
                <p role="status" className="py-12 text-center text-slate-500">
                    Loading events...
                </p>
            ) : events.length === 0 ? (
                <div className="panel py-12 text-center">
                    <h2 className="font-semibold">No events found</h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Try changing your search filters.
                    </p>
                </div>
            ) : (
                <>
                    <p className="text-sm text-slate-500">
                        {events.length} event(s) found
                    </p>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {events.map(event => (
                            <EventCard
                                key={event.id}
                                event={event}
                                onBook={setSelected}
                            />
                        ))}
                    </div>
                </>
            )}

            {selected && (
                <BookingDialog
                    key={selected.id}
                    event={selected}
                    token={token}
                    onClose={() => setSelected(null)}
                    onSuccess={bookingSucceeded}
                />
            )}
        </section>
    );
}
