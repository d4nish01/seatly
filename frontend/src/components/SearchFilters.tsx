import { FormEvent } from "react";
import { EventFilters } from "../types";

interface Props {
    filters: EventFilters;
    onChange: (filters: EventFilters) => void;
    onSearch: () => void;
    onReset: () => void;
    loading: boolean;
}

export default function SearchFilters({
    filters,
    onChange,
    onSearch,
    onReset,
    loading
}: Props) {
    function update(key: keyof EventFilters, value: string) {
        onChange({
            ...filters,
            [key]: value
        });
    }

    function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        onSearch();
    }

    return (
        <form onSubmit={submit} className="panel space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <label>
                    Event name
                    <input
                        className="field"
                        placeholder="Search events"
                        value={filters.name}
                        onChange={e => update("name", e.target.value)}
                    />
                </label>

                <label>
                    Venue
                    <input
                        className="field"
                        placeholder="City or location"
                        value={filters.venue}
                        onChange={e => update("venue", e.target.value)}
                    />
                </label>

                <label>
                    Category
                    <input
                        className="field"
                        placeholder="Music, Technology"
                        value={filters.category}
                        onChange={e => update("category", e.target.value)}
                    />
                </label>

                <label>
                    From date
                    <input
                        className="field"
                        type="date"
                        value={filters.dateFrom}
                        max={filters.dateTo || undefined}
                        onChange={e => update("dateFrom", e.target.value)}
                    />
                </label>

                <label>
                    To date
                    <input
                        className="field"
                        type="date"
                        value={filters.dateTo}
                        min={filters.dateFrom || undefined}
                        onChange={e => update("dateTo", e.target.value)}
                    />
                </label>

                <div className="grid grid-cols-2 gap-3">
                    <label>
                        Min price (₹)
                        <input
                            className="field"
                            type="number"
                            min="0"
                            step="0.01"
                            value={filters.minPrice}
                            onChange={e => {
                                update("minPrice", e.target.value);
                            }}
                        />
                    </label>

                    <label>
                        Max price (₹)
                        <input
                            className="field"
                            type="number"
                            min="0"
                            step="0.01"
                            value={filters.maxPrice}
                            onChange={e => {
                                update("maxPrice", e.target.value);
                            }}
                        />
                    </label>
                </div>
            </div>

            <div className="flex flex-wrap gap-3">
                <button className="btn" disabled={loading}>
                    {loading ? "Searching..." : "Search events"}
                </button>

                <button
                    className="btn-secondary"
                    type="button"
                    onClick={onReset}
                    disabled={loading}
                >
                    Reset filters
                </button>
            </div>
        </form>
    );
}
