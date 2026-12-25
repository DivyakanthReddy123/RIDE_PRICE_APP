import { DropoffIcon, FuelIcon, HomeIcon, PickupIcon } from './icons';
import Price from './Price';
import { formatCurrency, formatMiles } from '../utils/format';

const HOME = (
    <span aria-hidden="true" className="trip-stop trip-home">
        <HomeIcon size={13} strokeWidth={2.25} />
    </span>
);
const PICKUP = (
    <span aria-hidden="true" className="trip-stop" style={{ backgroundColor: 'var(--pin-start)' }}>
        <PickupIcon size={11} />
    </span>
);
const DROPOFF = (
    <span aria-hidden="true" className="trip-stop" style={{ backgroundColor: 'var(--pin-end)' }}>
        <DropoffIcon size={11} />
    </span>
);

// The drive in order, each part with the stop it starts from.
const LEGS = [
    { key: 'homeToPickup', label: 'Home to pickup', stop: HOME },
    { key: 'ride', label: 'Pickup to drop-off', stop: PICKUP },
    { key: 'dropoffToHome', label: 'Drop-off to home', stop: DROPOFF },
];

const orDash = (value, format) => (value == null ? '—' : format(value));

// Which gas cost leads the tile. It is always the one the profits are based on.
function getHeadline(rideDetails, isManual) {
    if (isManual) {
        return {
            label: 'Gas cost',
            detail: 'The entered distance, there and back',
            amount: rideDetails.totalGasCost,
        };
    }
    if (rideDetails && !rideDetails.driveLegs) {
        return {
            label: 'Old gas cost',
            detail: 'Pickup to drop-off, doubled',
            amount: rideDetails.totalGasCost,
            note: 'My gas cost is not available, because Google Maps could not look up the drive from home.',
        };
    }
    return {
        label: 'My gas cost',
        detail: `With the drive from home and back${rideDetails?.isRoundTrip ? ', twice' : ''}`,
        amount: rideDetails?.myGasCost,
        note: 'Old gas cost is pickup to drop-off, doubled.',
    };
}

/**
 * What the ride costs in gas: a glass tile below the fares. It also shows the
 * miles from home to the pickup, for the ride, and back home, unless Google
 * Maps doesn't know them. Without `rideDetails`, before the first estimate, the
 * tile has dashes for the numbers.
 */
function GasCost({ rideDetails, isManual }) {
    const { driveLegs, totalGasCost, totalMilesWithHome } = rideDetails ?? {};
    const { label, detail, amount, note } = getHeadline(rideDetails, isManual);

    return (
        <div className="flex flex-col gap-1.5">
            <div className={`gas ${rideDetails ? '' : 'tile-empty'}`}>
                <dl className="flex items-center gap-3">
                    <dt className="flex min-w-0 flex-1 items-center gap-3">
                        <span aria-hidden="true" className="fare-orb">
                            <FuelIcon size={18} />
                        </span>
                        <span className="min-w-0">
                            <span className="block text-name font-semibold tracking-[-0.01em]">{label}</span>
                            <span className="gas-label block">{detail}</span>
                        </span>
                    </dt>
                    <dd>
                        <Price amount={amount} />
                    </dd>
                </dl>

                {(driveLegs || !rideDetails) && (
                    <>
                        <ol aria-label="Miles for each part of the drive" className="trip">
                            {LEGS.map(({ key, label: legLabel, stop }, index) => (
                                <li key={key} className="trip-leg" style={{ '--leg': index }}>
                                    {stop}
                                    <span className={`trip-miles ${key === 'ride' ? 'trip-ride' : ''}`}>
                                        <span className="sr-only">{legLabel}: </span>
                                        {orDash(driveLegs?.[key], formatMiles)}
                                    </span>
                                    {index === LEGS.length - 1 && HOME}
                                </li>
                            ))}
                        </ol>
                        <dl className="gas-totals">
                            <div>
                                <dt className="gas-label">Old gas cost</dt>
                                <dd>{orDash(totalGasCost, formatCurrency)}</dd>
                            </div>
                            <div>
                                <dt className="gas-label">Total miles</dt>
                                <dd>{orDash(totalMilesWithHome, formatMiles)}</dd>
                            </div>
                        </dl>
                    </>
                )}
            </div>
            {note && <p className="text-small text-muted">{note}</p>}
        </div>
    );
}

/** The same tile while the gas cost is being worked out. */
export function GasCostSkeleton() {
    return (
        <div aria-hidden="true" className="gas tile-empty shimmer">
            <div className="flex items-center gap-3">
                <span className="skeleton size-[38px] shrink-0" />
                <span className="flex flex-1 flex-col gap-1.5">
                    <span className="skeleton h-3.5 w-24" />
                    <span className="skeleton h-3 w-40" />
                </span>
                <span className="skeleton h-6 w-20" />
            </div>
            <span className="skeleton mt-6 h-3.5" />
            <span className="skeleton mt-6 h-3.5 w-2/5" />
        </div>
    );
}

export default GasCost;
