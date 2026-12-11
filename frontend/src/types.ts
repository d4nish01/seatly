export type UserRole = "USER" | "ADMIN";

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    createdAt: string;
}

export interface AuthSession {
    token: string;
    user: User;
}

export interface Event {
    id: string;
    code: string;
    name: string;
    venue: string;
    category: string;
    startsAt: string;
    price: number;
    availableSeats: number;
    createdAt: string;
    updatedAt: string;
}

export interface Booking {
    id: string;
    userId: string;
    eventId: string;
    ticketCount: number;
    totalPrice: number;
    bookedAt: string;
    status: "CONFIRMED" | "CANCELLED";
}

export interface EventFilters {
    name: string;
    venue: string;
    category: string;
    dateFrom: string;
    dateTo: string;
    minPrice: string;
    maxPrice: string;
}

export interface CreateEventInput {
    code: string;
    name: string;
    venue: string;
    category: string;
    startsAt: string;
    price: number;
    availableSeats: number;
}

export type UpdateEventInput = Partial<
    Omit<CreateEventInput, "availableSeats">
>;
