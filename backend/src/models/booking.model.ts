export type BookingStatus = "CONFIRMED" | "CANCELLED";

export interface Booking {
    id: string;
    userId: string;
    eventId: string;
    ticketCount: number;
    totalPrice: number;
    bookedAt: string;
    status: BookingStatus;
}

export interface CreateBookingInput {
    eventId: string;
    ticketCount: number;
}

export interface InsertBookingInput {
    userId: string;
    eventId: string;
    ticketCount: number;
    totalPrice: number;
    bookedAt: string;
}
