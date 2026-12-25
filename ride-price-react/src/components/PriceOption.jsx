import { ArrowDownIcon, ArrowUpIcon, CarIcon, CrownIcon, TagIcon } from './icons';
import { formatCurrency, splitCurrency } from '../utils/format';

const TIERS = {
    green: { color: 'var(--tier-budget)', Icon: TagIcon },
    blue: { color: 'var(--tier-standard)', Icon: CarIcon },
    purple: { color: 'var(--tier-premium)', Icon: CrownIcon },
};

/**
 * One fare in the quote: a glass tile in the tier's color, with what is left
 * after gas and the price. `price` and `profit` are null before the first
 * estimate. `index` staggers the tiles as a new estimate rises in.
 */
function PriceOption({ name, color, index, price = null, profit = null }) {
    const { color: tierColor, Icon } = TIERS[color];
    const isEmpty = price == null;
    const isLoss = profit < 0;
    const { whole, cents } = splitCurrency(price ?? 0);

    return (
        <li
            className={`fare ${isEmpty ? 'fare-empty' : 'rise-in'}`}
            style={{ '--tier': tierColor, '--i': index }}
        >
            <span aria-hidden="true" className="fare-orb">
                <Icon size={21} />
            </span>
            <span className="flex flex-[1_0_auto] flex-col items-start gap-1">
                <span className="text-[17px] leading-[22px] font-semibold tracking-[-0.01em]">{name}</span>
                {profit != null && (
                    <span className={`fare-profit ${isLoss ? 'fare-loss' : ''}`}>
                        {isLoss ? <ArrowDownIcon size={12} /> : <ArrowUpIcon size={12} />}
                        {formatCurrency(Math.abs(profit))} {isLoss ? 'loss' : 'profit'}
                    </span>
                )}
            </span>
            {isEmpty ? (
                <span className="fare-price">—</span>
            ) : (
                <span className="fare-price">
                    {/* Read out as one amount instead of dollars and cents apart. */}
                    <span className="sr-only select-none">{formatCurrency(price)}</span>
                    <span aria-hidden="true">
                        {whole}
                        <span className="fare-cents">{cents}</span>
                    </span>
                </span>
            )}
        </li>
    );
}

/** The same tile while the price is being worked out. */
export function PriceOptionSkeleton({ color }) {
    return (
        <li aria-hidden="true" className="fare fare-empty shimmer" style={{ '--tier': TIERS[color].color }}>
            <span className="skeleton size-[42px] shrink-0" />
            <span className="flex flex-1 flex-col gap-2">
                <span className="skeleton h-4 w-24" />
                <span className="skeleton h-3.5 w-16" />
            </span>
            <span className="skeleton h-8 w-24" />
        </li>
    );
}

export default PriceOption;
