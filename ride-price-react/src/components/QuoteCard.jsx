import GasCost, { GasCostSkeleton } from './GasCost';
import HomeSetting from './HomeSetting';
import { DropoffIcon, PickupIcon } from './icons';
import PriceOption, { PriceOptionSkeleton } from './PriceOption';
import { formatMiles, formatMinutes } from '../utils/format';

// The three fares, shown with dashes until the first estimate.
const EMPTY_TIERS = [
    { name: 'Budget', color: 'green' },
    { name: 'Standard', color: 'blue' },
    { name: 'Premium', color: 'purple' },
];

function RouteStop({ label, pinColor, icon, address }) {
    return (
        <li className="flex items-center gap-2.5 text-body font-semibold">
            <span
                aria-hidden="true"
                className={`flex size-5 shrink-0 items-center justify-center rounded-full text-white ${address ? '' : 'opacity-60'}`}
                style={{ backgroundColor: pinColor }}
            >
                {icon}
            </span>
            {address ? (
                <span className="min-w-0 break-words">
                    <span className="sr-only">{label}: </span>
                    {address}
                </span>
            ) : (
                <span className="font-medium text-subtle">{label}</span>
            )}
        </li>
    );
}

/** The two ends of the ride, or only their names before the first estimate. */
function Route({ start, end }) {
    return (
        <ol aria-label="Route" className="flex flex-col gap-1.5">
            <RouteStop label="Pickup" pinColor="var(--pin-start)" icon={<PickupIcon size={10} />} address={start} />
            <RouteStop label="Drop-off" pinColor="var(--pin-end)" icon={<DropoffIcon size={10} />} address={end} />
        </ol>
    );
}

// What to know about the gas cost above it.
function getGasNote({ rideDetails, isManual, home }) {
    if (isManual) return 'A manual distance leaves out the drive from home.';
    if (!home) return 'Set your home to see My gas cost.';
    if (rideDetails && !rideDetails.driveLegs) {
        return 'My gas cost is not available, because Google Maps could not look up the drive from your home.';
    }
    return 'Old gas cost is pickup to drop-off, doubled.';
}

/**
 * The quote beside the form: the route, the three fares with their profit,
 * and the gas costs behind them. Everything is in place before the first
 * estimate, so the card keeps its height when the numbers arrive.
 */
function QuoteCard({ data, isLoading, error, home, onHomeChange, isMapsScriptLoaded, className = '' }) {
    const rideDetails = data?.rideDetails;
    const prices = data?.prices ?? EMPTY_TIERS;

    // A manual distance skips Google Maps: no travel time and no home legs.
    const isManual = rideDetails?.displayTime === 'Manual Entry';

    // myGasCost is null when no home is set or the lookup of the home legs
    // fails; profit then falls back to the Start ↔ End estimate.
    const hasMyGasCost = rideDetails?.myGasCost != null;
    const gasCost = hasMyGasCost ? rideDetails.myGasCost : rideDetails?.totalGasCost;

    let summary = null;
    if (isLoading) {
        summary = (
            <div role="status" className="shimmer flex flex-col gap-3 rounded-xl">
                <span className="sr-only">Working out the price…</span>
                <div className="flex flex-col gap-1.5">
                    <span className="skeleton h-5 w-4/5" />
                    <span className="skeleton h-5 w-3/5" />
                </div>
                <div className="flex gap-1.5">
                    <span className="skeleton h-[26px] w-16" />
                    <span className="skeleton h-[26px] w-16" />
                    <span className="skeleton h-[26px] w-24" />
                </div>
            </div>
        );
    } else if (rideDetails) {
        summary = (
            <>
                <Route start={rideDetails.startPointText} end={rideDetails.endPointText} />
                <ul aria-label="Trip details" className="flex flex-wrap gap-1.5">
                    <li className="chip">{formatMiles(rideDetails.displayDistance)}</li>
                    <li className="chip">{isManual ? 'Manual distance' : formatMinutes(rideDetails.displayTime)}</li>
                    <li className="chip">Pickup {rideDetails.time}</li>
                </ul>
            </>
        );
    } else if (!error) {
        summary = (
            <>
                <Route />
                <p className="text-body text-muted">Enter a ride request or a route to see the fares.</p>
            </>
        );
    }

    return (
        <article
            aria-labelledby="quote-title"
            aria-busy={isLoading}
            className={`glass flex flex-col gap-3 rounded-[28px] p-[18px] ${className}`}
        >
            {/* A single sweep of light each time a new estimate lands. */}
            {rideDetails && <span aria-hidden="true" className="glass-sweep" />}

            <div className="flex min-h-[26px] items-center justify-between gap-3">
                <h2 id="quote-title" className="text-title font-bold tracking-[-0.015em]">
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

            <div className="@container flex grow flex-col gap-2">
                {/* The key replays the reveal whenever the fares change. */}
                <ul
                    key={prices.map(({ price }) => price).join()}
                    aria-label="Pricing options"
                    className="flex grow flex-col gap-2"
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

                {isLoading ? (
                    <GasCostSkeleton />
                ) : (
                    <div className={rideDetails ? 'rise-in' : ''} style={{ '--i': prices.length - 1 }}>
                        <GasCost rideDetails={rideDetails} isManual={isManual} />
                    </div>
                )}

                <HomeSetting
                    home={home}
                    onChange={onHomeChange}
                    isMapsScriptLoaded={isMapsScriptLoaded}
                    isDisabled={isLoading}
                >
                    {getGasNote({ rideDetails, isManual, home })}
                </HomeSetting>
            </div>
        </article>
    );
}

export default QuoteCard;
