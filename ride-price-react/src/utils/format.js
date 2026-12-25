// Display formatting for the quote. US dollars and miles, as used by the app.

const currencyFormat = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
});

const milesFormat = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
});

/** 36.6 → "$36.60" */
export function formatCurrency(amount) {
    return currencyFormat.format(amount);
}

/** 36.6 → { whole: "$36", cents: ".60" }, to show the cents smaller */
export function splitCurrency(amount) {
    const text = formatCurrency(amount);
    return { whole: text.slice(0, -3), cents: text.slice(-3) };
}

/** 22.43 → "22.4 mi" */
export function formatMiles(miles) {
    return `${milesFormat.format(miles)} mi`;
}

/** 31 → "31 min", 95 → "1 h 35 min" */
export function formatMinutes(totalMinutes) {
    const minutes = Math.round(totalMinutes);
    if (minutes < 60) return `${minutes} min`;

    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}
