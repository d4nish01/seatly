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

export interface CreateEventInput {
    code: string;
    name: string;
    venue: string;
    category: string;
    startsAt: string;
    price: number;
    availableSeats: number;
}

export interface UpdateEventInput {
    code?: string;
    name?: string;
    venue?: string;
    category?: string;
    startsAt?: string;
    price?: number;
}

export interface EventFilters {
    name?: string;
    venue?: string;
    category?: string;
    dateFrom?: string;
    dateTo?: string;
    minPrice?: number;
    maxPrice?: number;
}
