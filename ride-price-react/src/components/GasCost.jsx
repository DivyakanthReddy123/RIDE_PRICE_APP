import { DropoffIcon, FuelIcon, HomeIcon, PickupIcon } from './icons';
import { formatCurrency, formatMiles, splitCurrency } from '../utils/format';

const HOME = (
    <span aria-hidden="true" className="trip-stop trip-home">
        <HomeIcon size={15} strokeWidth={2.25} />
    </span>
);
const PICKUP = (
    <span aria-hidden="true" className="trip-stop" style={{ backgroundColor: 'var(--pin-start)' }}>
        <PickupIcon size={13} />
    </span>
);
const DROPOFF = (
    <span aria-hidden="true" className="trip-stop" style={{ backgroundColor: 'var(--pin-end)' }}>
        <DropoffIcon size={13} />
    </span>
);

// The drive in order, each part with the stop it starts from.
const LEGS = [
    { key: 'homeToPickup', label: 'Home to pickup', stop: HOME },
    { key: 'ride', label: 'Pickup to drop-off', stop: PICKUP },
    { key: 'dropoffToHome', label: 'Drop-off to home', stop: DROPOFF },
];

// Which gas cost leads the tile. It is always the one the profits are based on.
function getHeadline({ myGasCost, totalGasCost, driveLegs, isRoundTrip }, isManual) {
    if (isManual) {
        return { label: 'Gas cost', detail: 'The entered distance, there and back', amount: totalGasCost };
    }
    if (driveLegs) {
        return {
            label: 'My gas cost',
            detail: `With the drive from home and back${isRoundTrip ? ', twice' : ''}`,
            amount: myGasCost,
            note: 'Old gas cost is pickup to drop-off, doubled.',
        };
    }
    return {
        label: 'Old gas cost',
        detail: 'Pickup to drop-off, doubled',
        amount: totalGasCost,
        note: 'My gas cost is not available, because Google Maps could not look up the drive from home.',
    };
}

/**
 * What the ride costs in gas: a glass tile below the fares. When Google Maps
 * knows the whole drive, it also shows the miles from home to the pickup, for
 * the ride, and back home.
 */
function GasCost({ rideDetails, isManual }) {
    const { driveLegs, totalGasCost, totalMilesWithHome } = rideDetails;
    const { label, detail, amount, note } = getHeadline(rideDetails, isManual);
    const { whole, cents } = splitCurrency(amount);

    return (
        <div className="@container flex flex-col gap-2.5">
            <div className="gas">
                <dl className="flex items-center gap-3">
                    <dt className="flex min-w-0 flex-1 items-center gap-3.5">
                        <span aria-hidden="true" className="fare-orb">
                            <FuelIcon size={21} />
                        </span>
                        <span className="min-w-0">
                            <span className="block text-[17px] leading-[22px] font-semibold tracking-[-0.01em]">
                                {label}
                            </span>
                            <span className="gas-label mt-0.5 block">{detail}</span>
                        </span>
                    </dt>
                    <dd className="fare-price">
                        <span className="sr-only select-none">{formatCurrency(amount)}</span>
                        <span aria-hidden="true">
                            {whole}
                            <span className="fare-cents">{cents}</span>
                        </span>
                    </dd>
                </dl>

                {driveLegs && (
                    <>
                        <ol aria-label="Miles for each part of the drive" className="trip">
                            {LEGS.map(({ key, label: legLabel, stop }, index) => (
                                <li key={key} className="trip-leg" style={{ '--leg': index }}>
                                    {stop}
                                    <span className={`trip-miles ${key === 'ride' ? 'trip-ride' : ''}`}>
                                        <span className="sr-only">{legLabel}: </span>
                                        {formatMiles(driveLegs[key])}
                                    </span>
                                    {index === LEGS.length - 1 && HOME}
                                </li>
                            ))}
                        </ol>
                        <dl className="gas-totals">
                            <div>
                                <dt className="gas-label">Old gas cost</dt>
                                <dd>{formatCurrency(totalGasCost)}</dd>
                            </div>
                            <div>
                                <dt className="gas-label">Total miles</dt>
                                <dd>{formatMiles(totalMilesWithHome)}</dd>
                            </div>
                        </dl>
                    </>
                )}
            </div>
            {note && <p className="text-xs leading-[18px] text-muted">{note}</p>}
        </div>
    );
}

export default GasCost;
