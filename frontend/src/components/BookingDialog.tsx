import { FormEvent, useEffect, useRef, useState } from "react";

import { Event, Booking } from "../types";
import { api } from "../api";
import {
    calculateTotal,
    errorMessage,
    formatPrice,
    isPast,
    isValidQuantity
} from "../utils";

interface Props {
    event: Event;
    token: string;
    onClose: () => void;
    onSuccess: (booking: Booking) => void;
}

export default function BookingDialog({
    event,
    token,
    onClose,
    onSuccess
}: Props) {
    const dialog = useRef<HTMLDialogElement>(null);

    const [quantity, setQuantity] = useState("1");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const count = Number(quantity);

    let total: number | null = null;

    const validQuantity = isValidQuantity(
        count,
        event.availableSeats
    );

    if (validQuantity) {
        try {
            total = calculateTotal(event.price, count);
        } catch {
            total = null;
        }
    }

    const canBook = validQuantity
        && total !== null
        && !isPast(event.startsAt);

    useEffect(() => {
        const element = dialog.current;

        element?.showModal();

        return () => {
            if (element?.open) {
                element.close();
            }
        };
    }, []);

    async function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!canBook || loading) {
            return;
        }

        setError("");
        setLoading(true);

        try {
            const booking = await api.book(
                token,
                event.id,
                count
            );

            onSuccess(booking);
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    return (
        <dialog
            ref={dialog}
            aria-labelledby="booking-title"
            className="m-auto w-[calc(100%-2rem)] max-w-md
                rounded-xl p-0 shadow-xl backdrop:bg-black/50"
            onCancel={e => {
                e.preventDefault();

                if (!loading) {
                    onClose();
                }
            }}
        >
            <form onSubmit={submit} className="space-y-5 p-6">
                <div className="flex items-center justify-between">
                    <h2 id="booking-title" className="text-xl font-bold">
                        Book tickets
                    </h2>

                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Close booking dialog"
                    >
                        Close
                    </button>
                </div>

                <div>
                    <p className="font-semibold">{event.name}</p>

                    <p className="text-sm text-slate-500">
                        {event.venue} · {event.availableSeats} seats available
                    </p>
                </div>

                {error && (
                    <div role="alert" className="error">
                        {error}
                    </div>
                )}

                <p className="text-sm">
                    Price per ticket: {formatPrice(event.price)}
                </p>

                <label>
                    Number of tickets
                    <input
                        className="field"
                        type="number"
                        min="1"
                        max={event.availableSeats}
                        step="1"
                        value={quantity}
                        onChange={e => setQuantity(e.target.value)}
                        disabled={loading}
                        required
                    />
                </label>

                {!validQuantity && (
                    <p className="text-sm text-red-600">
                        Enter a positive whole number within availability.
                    </p>
                )}

                {validQuantity && total === null && (
                    <p className="text-sm text-red-600">
                        The ticket total exceeds the supported limit.
                    </p>
                )}

                {isPast(event.startsAt) && (
                    <p className="text-sm text-red-600">
                        This event has already started.
                    </p>
                )}

                <div className="flex justify-between border-t pt-4">
                    <span className="font-medium">Estimated total</span>

                    <span className="text-xl font-bold">
                        {total === null ? "—" : formatPrice(total)}
                    </span>
                </div>

                <p className="text-xs text-slate-500">
                    Final price and availability are verified by the server.
                </p>

                <button
                    className="btn w-full"
                    disabled={!canBook || loading}
                >
                    {loading ? "Booking..." : "Confirm booking"}
                </button>
            </form>
        </dialog>
    );
}
