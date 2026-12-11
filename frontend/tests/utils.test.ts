import { describe, expect, it } from "vitest";

import {
    isValidQuantity,
    calculateTotal,
    rupeesToPaise,
    dateRangeBoundary
} from "../src/utils";

describe("Ticket quantity", () => {
    it("accepts one ticket", () => {
        expect(isValidQuantity(1, 10)).toBe(true);
    });

    it("accepts all available seats", () => {
        expect(isValidQuantity(10, 10)).toBe(true);
    });

    it.each([0, -1, 1.5, 11, NaN, Infinity])(
        "rejects invalid ticket count %s",
        (count) => {
            expect(isValidQuantity(count, 10)).toBe(false);
        }
    );

    it("rejects bookings when sold out", () => {
        expect(isValidQuantity(1, 0)).toBe(false);
    });
});

describe("Price calculation", () => {
    it("calculates totals in paise", () => {
        expect(calculateTotal(50000, 3)).toBe(150000);
    });

    it("supports free tickets", () => {
        expect(calculateTotal(0, 3)).toBe(0);
    });

    it("rejects unsafe totals", () => {
        expect(() => {
            calculateTotal(Number.MAX_SAFE_INTEGER, 2);
        }).toThrow();
    });

    it("converts rupees to paise", () => {
        expect(rupeesToPaise("500.25")).toBe(50025);
        expect(rupeesToPaise("0")).toBe(0);
        expect(rupeesToPaise("0.29")).toBe(29);
    });

    it.each(["-1", "", "abc", "1.234", "1e3"])(
        "rejects invalid money input %s",
        (value) => {
            expect(() => rupeesToPaise(value)).toThrow();
        }
    );
});

describe("Search dates", () => {
    it("includes the beginning of the selected day", () => {
        const date = "2027-01-15";

        expect(dateRangeBoundary(date, false)).toBe(
            new Date(`${date}T00:00:00.000`).toISOString()
        );
    });

    it("includes the entire final day", () => {
        const date = "2027-01-15";

        expect(dateRangeBoundary(date, true)).toBe(
            new Date(`${date}T23:59:59.999`).toISOString()
        );
    });
});
