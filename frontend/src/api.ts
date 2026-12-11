import {
    AuthSession,
    User,
    Event,
    Booking,
    EventFilters,
    CreateEventInput,
    UpdateEventInput
} from "./types";

import {
    rupeesToPaise,
    dateRangeBoundary
} from "./utils";

export const SESSION_KEY = "eventhub-session";

class ApiError extends Error {
    constructor(
        public readonly status: number,
        message: string
    ) {
        super(message);
        this.name = "ApiError";
    }
}

async function apiRequest<T>(
    path: string,
    options: RequestInit = {},
    token?: string
): Promise<T> {
    const headers = new Headers(options.headers);

    if (options.body !== undefined) {
        headers.set("Content-Type", "application/json");
    }

    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(`/api${path}`, {
        ...options,
        headers
    });

    if (!response.ok) {
        const body = await response.json().catch(() => null);

        if (response.status === 401 && token) {
            sessionStorage.removeItem(SESSION_KEY);

            window.dispatchEvent(
                new EventTargetEvent("auth-expired")
            );
        }

        throw new ApiError(
            response.status,
            typeof body?.error === "string"
                ? body.error
                : `Request failed (${response.status})`
        );
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json() as Promise<T>;
}

const EventTargetEvent = globalThis.Event;

export const api = {
    register(input: {
        name: string;
        email: string;
        password: string;
    }) {
        return apiRequest<User>("/auth/register", {
            method: "POST",
            body: JSON.stringify(input)
        });
    },

    login(input: {
        email: string;
        password: string;
    }) {
        return apiRequest<AuthSession>("/auth/login", {
            method: "POST",
            body: JSON.stringify(input)
        });
    },

    listEvents(token: string) {
        return apiRequest<Event[]>("/events", {}, token);
    },

    getEvent(token: string, id: string) {
        return apiRequest<Event>(
            `/events/${encodeURIComponent(id)}`,
            {},
            token
        );
    },

    searchEvents(token: string, filters: EventFilters) {
        const query = new URLSearchParams();

        for (const field of ["name", "venue", "category"] as const) {
            const value = filters[field].trim();

            if (value) {
                query.set(field, value);
            }
        }

        if (filters.dateFrom) {
            query.set(
                "dateFrom",
                dateRangeBoundary(filters.dateFrom, false)
            );
        }

        if (filters.dateTo) {
            query.set(
                "dateTo",
                dateRangeBoundary(filters.dateTo, true)
            );
        }

        if (filters.minPrice.trim()) {
            query.set(
                "minPrice",
                String(rupeesToPaise(filters.minPrice))
            );
        }

        if (filters.maxPrice.trim()) {
            query.set(
                "maxPrice",
                String(rupeesToPaise(filters.maxPrice))
            );
        }

        return apiRequest<Event[]>(
            `/events/search?${query.toString()}`,
            {},
            token
        );
    },

    createEvent(token: string, input: CreateEventInput) {
        return apiRequest<Event>("/events", {
            method: "POST",
            body: JSON.stringify(input)
        }, token);
    },

    updateEvent(
        token: string,
        id: string,
        input: UpdateEventInput
    ) {
        return apiRequest<Event>(
            `/events/${encodeURIComponent(id)}`,
            {
                method: "PUT",
                body: JSON.stringify(input)
            },
            token
        );
    },

    deleteEvent(token: string, id: string) {
        return apiRequest<void>(
            `/events/${encodeURIComponent(id)}`,
            { method: "DELETE" },
            token
        );
    },

    addSeats(token: string, id: string, seats: number) {
        return apiRequest<Event>(
            `/events/${encodeURIComponent(id)}/add-seats`,
            {
                method: "POST",
                body: JSON.stringify({ seats })
            },
            token
        );
    },

    book(token: string, eventId: string, ticketCount: number) {
        return apiRequest<Booking>(`/events/${encodeURIComponent(eventId)}/book`, {
            method: "POST",
            body: JSON.stringify({
                tickets: ticketCount
            })
        }, token);
    },

    listBookings(token: string) {
        return apiRequest<Booking[]>("/bookings/me", {}, token);
    },

    cancelBooking(token: string, bookingId: string) {
        return apiRequest<Booking>(
            `/bookings/${encodeURIComponent(bookingId)}/cancel`,
            { method: "POST" },
            token
        );
    }
};
