import { formatCurrency } from '../utils/format';

const TIER_DOT = {
    green: 'bg-tier-budget',
    blue: 'bg-tier-standard',
    purple: 'bg-tier-premium',
};

/**
 * One fare in the quote: tier name, what is left after gas, and the price.
 * `price` and `profit` are null before the first estimate.
 */
function PriceOption({ name, color, price = null, profit = null }) {
    let profitText = '—';
    let profitClass = 'text-subtle';
    if (profit != null) {
        profitText = profit < 0 ? `${formatCurrency(-profit)} loss` : `${formatCurrency(profit)} profit`;
        profitClass = profit < 0 ? 'text-[var(--danger-ink)]' : 'text-profit';
    }

    return (
        <li className="flex items-center justify-between gap-3 border-b border-[var(--line-soft)] py-3 last:border-b-0">
            <div className="flex min-w-0 flex-col gap-0.5">
                <span className="flex items-center gap-2 text-base leading-[22px] font-semibold">
                    <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${TIER_DOT[color]}`} />
                    {name}
                </span>
                <span className={`pl-[18px] text-[13px] leading-[18px] font-semibold ${profitClass}`}>
                    {profitText}
                </span>
            </div>
            <span className="text-[26px] leading-8 font-bold tracking-[-0.02em] tabular-nums">
                {price == null ? '—' : formatCurrency(price)}
            </span>
        </li>
    );
}

export default PriceOption;
