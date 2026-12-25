import { DropoffIcon, PickupIcon } from './icons';
import PriceOption, { PriceOptionSkeleton } from './PriceOption';
import { formatCurrency, formatMiles, formatMinutes } from '../utils/format';

// The three fares, shown with dashes until the first estimate.
const EMPTY_TIERS = [
    { name: 'Budget', color: 'green' },
    { name: 'Standard', color: 'blue' },
    { name: 'Premium', color: 'purple' },
];

function Stat({ label, value, accent = false }) {
    return (
        <div className={accent ? 'stat stat-accent' : 'stat'}>
            <dt>{label}</dt>
            <dd>{value}</dd>
        </div>
    );
}

function RouteStop({ label, pinColor, icon, children }) {
    return (
        <li className="flex items-center gap-3 text-base leading-[22px] font-semibold">
            <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-full text-white"
                style={{ backgroundColor: pinColor }}
            >
                {icon}
            </span>
            <span className="min-w-0 break-words">
                <span className="sr-only">{label}: </span>
                {children}
            </span>
        </li>
    );
}

/**
 * The quote beside the form: the route, the three fares with their profit,
 * and the gas costs behind them. Shows an empty, loading or error state when
 * there is no estimate yet.
 */
function QuoteCard({ data, isLoading, error, className = '' }) {
    const rideDetails = data?.rideDetails;
    const prices = data?.prices ?? EMPTY_TIERS;

    // A manual distance skips Google Maps: no travel time and no home legs.
    const isManual = rideDetails?.displayTime === 'Manual Entry';

    // myGasCost is null when the Distance Matrix lookup for the home legs
    // fails; profit then falls back to the Start ↔ End estimate.
    const hasMyGasCost = rideDetails?.myGasCost != null;
    const gasCost = hasMyGasCost ? rideDetails.myGasCost : rideDetails?.totalGasCost;

    let summary = null;
    if (isLoading) {
        summary = (
            <div role="status" className="shimmer flex flex-col gap-4 rounded-[18px]">
                <span className="sr-only">Working out the price…</span>
                <div className="flex flex-col gap-2.5">
                    <span className="skeleton h-6 w-4/5" />
                    <span className="skeleton h-6 w-3/5" />
                </div>
                <div className="flex gap-1.5">
                    <span className="skeleton h-[30px] w-[68px]" />
                    <span className="skeleton h-[30px] w-[68px]" />
                    <span className="skeleton h-[30px] w-[104px]" />
                </div>
            </div>
        );
    } else if (rideDetails) {
        summary = (
            <>
                <ol aria-label="Route" className="flex flex-col gap-2.5">
                    <RouteStop label="Pickup" pinColor="var(--pin-start)" icon={<PickupIcon size={11} />}>
                        {rideDetails.startPointText}
                    </RouteStop>
                    <RouteStop label="Drop-off" pinColor="var(--pin-end)" icon={<DropoffIcon size={11} />}>
                        {rideDetails.endPointText}
                    </RouteStop>
                </ol>
                <ul aria-label="Trip details" className="flex flex-wrap gap-1.5">
                    <li className="chip">{formatMiles(rideDetails.displayDistance)}</li>
                    <li className="chip">{isManual ? 'Manual distance' : formatMinutes(rideDetails.displayTime)}</li>
                    <li className="chip">Pickup {rideDetails.time}</li>
                </ul>
            </>
        );
    } else if (!error) {
        summary = (
            <p className="text-[15px] leading-[22px] text-muted">
                Enter a ride request or a route to see the fares.
            </p>
        );
    }

    return (
        <article
            aria-labelledby="quote-title"
            aria-busy={isLoading}
            className={`glass flex flex-col gap-4 rounded-[32px] p-5 ${className}`}
        >
            {/* A single sweep of light each time a new estimate lands. */}
            {rideDetails && <span aria-hidden="true" className="glass-sweep" />}

            <div className="flex items-center justify-between gap-3">
                <h2 id="quote-title" className="text-[22px] leading-7 font-bold tracking-[-0.02em]">
                    Quote
                </h2>
                {rideDetails && (
                    <span className="chip font-semibold">{rideDetails.isRoundTrip ? 'Round trip' : 'One way'}</span>
                )}
            </div>

            {error && (
                <p role="alert" className="alert">
                    {error}
                </p>
            )}

            {summary}

            {/* The key replays the reveal whenever the fares change. */}
            <ul
                key={prices.map(({ price }) => price).join()}
                aria-label="Pricing options"
                className="@container flex flex-col gap-2.5"
            >
                {prices.map((option, index) =>
                    isLoading ? (
                        <PriceOptionSkeleton key={option.name} color={option.color} />
                    ) : (
                        <PriceOption
                            key={option.name}
                            name={option.name}
                            color={option.color}
                            index={index}
                            price={option.price}
                            profit={option.price != null && gasCost != null ? option.price - gasCost : null}
                        />
                    )
                )}
            </ul>

            {rideDetails && (
                <div className="rise-in flex flex-col gap-2" style={{ '--i': prices.length - 1 }}>
                    {isManual ? (
                        <dl className="flex gap-2">
                            <Stat accent label="Gas cost" value={formatCurrency(rideDetails.totalGasCost)} />
                        </dl>
                    ) : (
                        <dl className="flex gap-2">
                            <Stat
                                accent
                                label="My gas cost"
                                value={hasMyGasCost ? formatCurrency(rideDetails.myGasCost) : 'Not available'}
                            />
                            <Stat label="Old gas cost" value={formatCurrency(rideDetails.totalGasCost)} />
                            <Stat
                                label="Total miles"
                                value={rideDetails.totalMilesWithHome > 0 ? formatMiles(rideDetails.totalMilesWithHome) : 'Not available'}
                            />
                        </dl>
                    )}
                    <p className="text-xs leading-[18px] text-muted">
                        {isManual
                            ? 'Gas cost covers the entered distance there and back.'
                            : 'My gas cost includes the drive from home and back. Old gas cost is pickup to drop-off, doubled.'}
                    </p>
                </div>
            )}
        </article>
    );
}

export default QuoteCard;
