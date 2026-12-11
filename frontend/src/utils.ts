import { EventFilters } from "./types";

export const emptyFilters: EventFilters = {
    name: "",
    venue: "",
    category: "",
    dateFrom: "",
    dateTo: "",
    minPrice: "",
    maxPrice: ""
};

export function formatPrice(paise: number): string {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(paise / 100);
}

export function formatDate(value: string): string {
    return new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

export function isPast(value: string): boolean {
    return Date.parse(value) <= Date.now();
}

export function isValidQuantity(
    count: number,
    availableSeats: number
): boolean {
    return Number.isSafeInteger(count)
        && count >= 1
        && count <= availableSeats;
}

export function calculateTotal(
    price: number,
    count: number
): number {
    const total = price * count;

    if (
        !Number.isSafeInteger(price) ||
        !Number.isSafeInteger(count) ||
        price < 0 ||
        count < 1 ||
        !Number.isSafeInteger(total)
    ) {
        throw new Error("Invalid ticket total");
    }

    return total;
}

export function rupeesToPaise(value: string): number {
    const text = value.trim();

    if (!/^\d+(?:\.\d{1,2})?$/.test(text)) {
        throw new Error(
            "Enter a valid price with up to two decimal places"
        );
    }

    const [whole, fraction = ""] = text.split(".");

    const paise = BigInt(whole) * 100n
        + BigInt(fraction.padEnd(2, "0"));

    if (paise > BigInt(Number.MAX_SAFE_INTEGER)) {
        throw new Error("Price is out of range");
    }

    return Number(paise);
}

export function dateRangeBoundary(
    value: string,
    endOfDay: boolean
): string {
    const time = endOfDay
        ? "23:59:59.999"
        : "00:00:00.000";

    return new Date(`${value}T${time}`).toISOString();
}

export function errorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "Something went wrong";
}
