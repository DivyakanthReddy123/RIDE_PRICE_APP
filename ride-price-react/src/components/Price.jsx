import { formatCurrency, splitCurrency } from '../utils/format';

/** A large amount with smaller cents, or a dash while there is none. */
function Price({ amount }) {
    if (amount == null) return <span className="fare-price">—</span>;

    const { whole, cents } = splitCurrency(amount);
    return (
        <span className="fare-price">
            {/* Read out as one amount instead of dollars and cents apart. */}
            <span className="sr-only select-none">{formatCurrency(amount)}</span>
            <span aria-hidden="true">
                {whole}
                <span className="fare-cents">{cents}</span>
            </span>
        </span>
    );
}

export default Price;
