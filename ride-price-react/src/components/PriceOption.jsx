import { ArrowDownIcon, ArrowUpIcon } from './icons';
import LitSymbol from './LitSymbol';
import Price from './Price';
import { formatCurrency } from '../utils/format';

const TIERS = {
    green: { color: 'var(--tier-budget)', symbol: 'budget' },
    blue: { color: 'var(--tier-standard)', symbol: 'standard' },
    purple: { color: 'var(--tier-premium)', symbol: 'premium' },
};

/**
 * One fare in the quote: a glass tile in the tier's color, with what is left
 * after gas and the price. `price` and `profit` are null before the first
 * estimate. `index` staggers the tiles as a new estimate rises in.
 */
function PriceOption({ name, color, index, price = null, profit = null }) {
    const { color: tierColor, symbol } = TIERS[color];
    const isLoss = profit < 0;

    return (
        <li
            className={`fare ${price == null ? 'tile-empty' : 'rise-in'}`}
            style={{ '--tier': tierColor, '--i': index }}
        >
            <LitSymbol name={symbol} />
            <span className="flex flex-[1_0_auto] flex-col items-start gap-0.5">
                <span className="text-name font-semibold tracking-[-0.01em]">{name}</span>
                {profit != null && (
                    <span className={`fare-profit ${isLoss ? 'fare-loss' : ''}`}>
                        {isLoss ? <ArrowDownIcon size={11} /> : <ArrowUpIcon size={11} />}
                        {formatCurrency(Math.abs(profit))} {isLoss ? 'loss' : 'profit'}
                    </span>
                )}
            </span>
            <Price amount={price} />
        </li>
    );
}

/** The same tile while the price is being worked out. */
export function PriceOptionSkeleton({ color }) {
    return (
        <li aria-hidden="true" className="fare tile-empty shimmer" style={{ '--tier': TIERS[color].color }}>
            <span className="skeleton mx-[3px] size-8 shrink-0 rounded-xl" />
            <span className="flex flex-1 flex-col gap-1.5">
                <span className="skeleton h-3.5 w-20" />
                <span className="skeleton h-3 w-24" />
            </span>
            <span className="skeleton h-5 w-16" />
        </li>
    );
}

export default PriceOption;
