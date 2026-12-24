export function formatDateRange(startDate: string, endDate: string | null) {
    const start = new Date(startDate);
    const startLabel = start.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
    });

    if (!endDate) return `${startLabel} – Present`;

    const end = new Date(endDate);
    const endLabel = end.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
    });

    return `${startLabel} – ${endLabel}`;
}
