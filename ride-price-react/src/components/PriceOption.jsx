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
 * estimate.
 */
function PriceOption({ name, color, price = null, profit = null }) {
    const { color: tierColor, Icon } = TIERS[color];
    const isEmpty = price == null;
    const isLoss = profit < 0;
    const { whole, cents } = splitCurrency(price ?? 0);

    return (
        <li className={`fare ${isEmpty ? 'fare-empty' : ''}`} style={{ '--tier': tierColor }}>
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

export default PriceOption;
