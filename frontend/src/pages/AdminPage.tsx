import { FormEvent, useEffect, useRef, useState } from "react";

import { api } from "../api";
import { Event } from "../types";
import { useAuth } from "../context/AuthContext";

import {
    errorMessage,
    formatDate,
    formatPrice,
    rupeesToPaise
} from "../utils";

const initialForm = {
    code: "",
    name: "",
    venue: "",
    category: "",
    startsAt: "",
    price: "",
    availableSeats: ""
};

function localDateTime(value: string): string {
    const date = new Date(value);

    const local = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    );

    return local.toISOString().slice(0, 19);
}

export default function AdminPage() {
    const { session } = useAuth();
    const token = session?.token ?? "";

    const [events, setEvents] = useState<Event[]>([]);
    const [form, setForm] = useState({ ...initialForm });
    const [editingId, setEditingId] = useState<string | null>(null);

    const [selectedId, setSelectedId] = useState("");
    const [seats, setSeats] = useState("");

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const requestId = useRef(0);

    async function load() {
        const id = ++requestId.current;

        setLoading(true);

        try {
            const result = await api.listEvents(token);

            if (id === requestId.current) {
                setEvents(result);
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
        void load();

        return () => {
            requestId.current++;
        };
    }, [token]);

    function updateField(
        key: keyof typeof initialForm,
        value: string
    ) {
        setForm(current => ({
            ...current,
            [key]: value
        }));
    }

    function resetForm() {
        setForm({ ...initialForm });
        setEditingId(null);
    }

    function startEdit(event: Event) {
        setEditingId(event.id);

        setForm({
            code: event.code,
            name: event.name,
            venue: event.venue,
            category: event.category,
            startsAt: localDateTime(event.startsAt),
            price: (event.price / 100).toFixed(2),
            availableSeats: String(event.availableSeats)
        });

        setError("");
        setSuccess("");
    }

    async function saveEvent(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (busy) {
            return;
        }

        setError("");
        setSuccess("");
        setBusy(true);

        try {
            const data = {
                code: form.code.trim(),
                name: form.name.trim(),
                venue: form.venue.trim(),
                category: form.category.trim(),
                startsAt: new Date(form.startsAt).toISOString(),
                price: rupeesToPaise(form.price)
            };

            if (editingId) {
                const updated = await api.updateEvent(
                    token,
                    editingId,
                    data
                );

                setSuccess(`Updated ${updated.name}.`);
            } else {
                const availableSeats = Number(form.availableSeats);

                if (
                    !form.availableSeats.trim() ||
                    !Number.isSafeInteger(availableSeats) ||
                    availableSeats < 0
                ) {
                    throw new Error(
                        "Initial seats must be a non-negative whole number"
                    );
                }

                const created = await api.createEvent(token, {
                    ...data,
                    availableSeats
                });

                setSuccess(`Created ${created.name}.`);
            }

            resetForm();
            await load();
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    async function addSeats(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (busy) {
            return;
        }

        setError("");
        setSuccess("");

        const count = Number(seats);

        if (
            !selectedId ||
            !Number.isSafeInteger(count) ||
            count < 1
        ) {
            setError("Select an event and enter a positive whole number");
            return;
        }

        setBusy(true);

        try {
            const updated = await api.addSeats(
                token,
                selectedId,
                count
            );

            setSuccess(
                `${updated.name} now has ` +
                `${updated.availableSeats} available seats.`
            );

            setSeats("");
            await load();
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    async function deleteEvent(event: Event) {
        if (busy) {
            return;
        }

        if (!window.confirm(`Delete ${event.name}?`)) {
            return;
        }

        setError("");
        setSuccess("");
        setBusy(true);

        try {
            await api.deleteEvent(token, event.id);

            if (editingId === event.id) {
                resetForm();
            }

            if (selectedId === event.id) {
                setSelectedId("");
            }

            setSuccess(`${event.name} deleted.`);
            await load();
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">
                    Admin dashboard
                </h1>

                <p className="mt-2 text-slate-600">
                    Manage events and ticket availability.
                </p>
            </div>

            {error && (
                <div role="alert" className="error">{error}</div>
            )}

            {success && (
                <div role="status" className="success">{success}</div>
            )}

            <div className="grid items-start gap-6 lg:grid-cols-2">
                <form onSubmit={saveEvent} className="panel space-y-4">
                    <h2 className="text-xl font-semibold">
                        {editingId ? "Edit event" : "Create event"}
                    </h2>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <label>
                            Event code
                            <input
                                className="field"
                                value={form.code}
                                onChange={e => {
                                    updateField("code", e.target.value);
                                }}
                                required
                            />
                        </label>

                        <label>
                            Event name
                            <input
                                className="field"
                                value={form.name}
                                onChange={e => {
                                    updateField("name", e.target.value);
                                }}
                                required
                            />
                        </label>

                        <label>
                            Venue
                            <input
                                className="field"
                                value={form.venue}
                                onChange={e => {
                                    updateField("venue", e.target.value);
                                }}
                                required
                            />
                        </label>

                        <label>
                            Category
                            <input
                                className="field"
                                value={form.category}
                                onChange={e => {
                                    updateField("category", e.target.value);
                                }}
                                required
                            />
                        </label>

                        <label className="sm:col-span-2">
                            Event start (local time)
                            <input
                                className="field"
                                type="datetime-local"
                                step="1"
                                value={form.startsAt}
                                onChange={e => {
                                    updateField("startsAt", e.target.value);
                                }}
                                required
                            />
                        </label>

                        <label>
                            Ticket price (₹)
                            <input
                                className="field"
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.price}
                                onChange={e => {
                                    updateField("price", e.target.value);
                                }}
                                required
                            />
                        </label>

                        {!editingId && (
                            <label>
                                Initial seats
                                <input
                                    className="field"
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={form.availableSeats}
                                    onChange={e => {
                                        updateField(
                                            "availableSeats",
                                            e.target.value
                                        );
                                    }}
                                    required
                                />
                            </label>
                        )}
                    </div>

                    <div className="flex gap-3">
                        <button className="btn" disabled={busy}>
                            {busy
                                ? "Saving..."
                                : editingId
                                    ? "Save changes"
                                    : "Create event"}
                        </button>

                        {editingId && (
                            <button
                                className="btn-secondary"
                                type="button"
                                disabled={busy}
                                onClick={resetForm}
                            >
                                Cancel edit
                            </button>
                        )}
                    </div>
                </form>

                <form onSubmit={addSeats} className="panel space-y-4">
                    <h2 className="text-xl font-semibold">
                        Add seats
                    </h2>

                    <label>
                        Select event
                        <select
                            className="field"
                            value={selectedId}
                            onChange={e => setSelectedId(e.target.value)}
                            required
                        >
                            <option value="">Choose an event</option>

                            {events.map(event => (
                                <option key={event.id} value={event.id}>
                                    {event.name} — {event.availableSeats} seats
                                </option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Additional seats
                        <input
                            className="field"
                            type="number"
                            min="1"
                            step="1"
                            value={seats}
                            onChange={e => setSeats(e.target.value)}
                            required
                        />
                    </label>

                    <button
                        className="btn"
                        disabled={busy || !selectedId}
                    >
                        {busy ? "Processing..." : "Add seats"}
                    </button>
                </form>
            </div>

            <div className="panel">
                <h2 className="mb-4 text-xl font-semibold">
                    Manage events
                </h2>

                {loading ? (
                    <p role="status" className="text-slate-500">
                        Loading events...
                    </p>
                ) : events.length === 0 ? (
                    <p className="text-slate-500">
                        No events have been created.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                    <th className="p-3">Code</th>
                                    <th className="p-3">Event</th>
                                    <th className="p-3">Starts</th>
                                    <th className="p-3">Price</th>
                                    <th className="p-3">Seats</th>
                                    <th className="p-3">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {events.map(event => (
                                    <tr
                                        key={event.id}
                                        className="border-t border-slate-100"
                                    >
                                        <td className="p-3">{event.code}</td>

                                        <td className="p-3 font-medium">
                                            {event.name}
                                        </td>

                                        <td className="p-3 whitespace-nowrap">
                                            {formatDate(event.startsAt)}
                                        </td>

                                        <td className="p-3 whitespace-nowrap">
                                            {formatPrice(event.price)}
                                        </td>

                                        <td className="p-3">
                                            {event.availableSeats}
                                        </td>

                                        <td className="p-3">
                                            <div className="flex gap-2">
                                                <button
                                                    className="btn-secondary"
                                                    disabled={busy}
                                                    onClick={() => startEdit(event)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="btn-danger"
                                                    disabled={busy}
                                                    onClick={() => {
                                                        void deleteEvent(event);
                                                    }}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
}
