import React, { useEffect, useRef } from "react";
import { ArrowRightIcon, DropoffIcon, PickupIcon, SparkleIcon, SwapIcon } from "./icons";

const numberFieldClass =
    "field h-11 w-full rounded-[14px] text-base font-semibold";

const AUTOCOMPLETE_OPTIONS = {
    componentRestrictions: { country: "us" }, // Restrict to US (can remove if not needed)
    fields: ["formatted_address", "geometry", "name"],
};

function InputForm({ inputs, setInputs, onCalculate, isLoading, isMapsScriptLoaded, className = "" }) {
    const startInputRef = useRef(null);
    const endInputRef = useRef(null);
    // One Autocomplete per field; refs survive StrictMode's effect re-run.
    const autocompleteRefs = useRef({ startPointInput: null, destinationInput: null });

    // Attach Google Places Autocomplete once the Maps script (with Places) has loaded.
    useEffect(() => {
        const places = window.google?.maps?.places;
        if (!isMapsScriptLoaded || !places) return;

        const attach = (input, field) => {
            if (!input || autocompleteRefs.current[field]) return;

            const autocomplete = new places.Autocomplete(input, AUTOCOMPLETE_OPTIONS);
            autocomplete.addListener("place_changed", () => {
                const { name, formatted_address: address } = autocomplete.getPlace() ?? {};
                if (!address) return;

                // Keep the place's name: the airport fee looks for "airport" in it.
                const picked = !name || address.includes(name) ? address : `${name}, ${address}`;
                setInputs((prev) => ({
                    ...prev,
                    [field]: picked,
                    pickedAddresses: [...prev.pickedAddresses, picked],
                }));
            });
            autocompleteRefs.current[field] = autocomplete;
        };

        attach(startInputRef.current, "startPointInput");
        attach(endInputRef.current, "destinationInput");
    }, [isMapsScriptLoaded, setInputs]);

    const handleChange = (e) => {
        const { id, value } = e.target;
        setInputs((prev) => ({ ...prev, [id]: value }));
    };

    const handleTripTypeChange = (e) => {
        setInputs((prev) => ({ ...prev, roundTripCheck: e.target.value === "round-trip" }));
    };

    const swapStops = () => {
        setInputs((prev) => ({
            ...prev,
            startPointInput: prev.destinationInput,
            destinationInput: prev.startPointInput,
        }));
    };

    return (
        <section
            aria-label="Ride details"
            className={`glass flex flex-col gap-4 rounded-[32px] px-5 py-[22px] ${className}`}
        >
            {/* Ride text */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-3">
                    <label htmlFor="rideText" className="text-[15px] leading-5 font-semibold">
                        Ride request
                    </label>
                    <span className="badge-ai">
                        <SparkleIcon />
                        Parsed by AI
                    </span>
                </div>
                <textarea
                    id="rideText"
                    value={inputs.rideText}
                    onChange={handleChange}
                    rows="2"
                    className="field w-full resize-y rounded-[18px] px-3.5 py-3 text-base leading-[22px]"
                    placeholder="e.g. Need a ride from UB North Campus to Niagara Falls around 10 am"
                />
            </div>

            <div className="flex items-center gap-3" aria-hidden="true">
                <span className="h-px flex-1 bg-[var(--line)]" />
                <span className="text-[13px] leading-[18px] font-medium text-subtle">or enter the route</span>
                <span className="h-px flex-1 bg-[var(--line)]" />
            </div>

            {/* Pickup and drop-off */}
            <div className="flex items-center gap-2.5">
                <div className="field min-w-0 flex-1 rounded-[20px]">
                    <div className="flex h-[58px] items-center gap-3 px-3">
                        <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--pin-start)] text-white">
                            <PickupIcon />
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col">
                            <label htmlFor="startPointInput" className="text-[11px] leading-[14px] font-semibold tracking-[0.02em] text-muted">
                                Pickup
                            </label>
                            <input
                                type="text"
                                id="startPointInput"
                                ref={startInputRef}
                                autoComplete="off"
                                value={inputs.startPointInput}
                                onChange={handleChange}
                                className="h-6 w-full min-w-0 bg-transparent text-base"
                                placeholder="e.g. UB North Campus, airport"
                            />
                        </div>
                    </div>
                    <div className="ml-[52px] h-px bg-[var(--line-soft)]" />
                    <div className="flex h-[58px] items-center gap-3 px-3">
                        <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--pin-end)] text-white">
                            <DropoffIcon />
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col">
                            <label htmlFor="destinationInput" className="text-[11px] leading-[14px] font-semibold tracking-[0.02em] text-muted">
                                Drop-off
                            </label>
                            <input
                                type="text"
                                id="destinationInput"
                                ref={endInputRef}
                                autoComplete="off"
                                value={inputs.destinationInput}
                                onChange={handleChange}
                                className="h-6 w-full min-w-0 bg-transparent text-base"
                                placeholder="e.g. Ellicott Complex, Walmart"
                            />
                        </div>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={swapStops}
                    className="icon-btn"
                    aria-label="Swap pickup and drop-off"
                    title="Swap pickup and drop-off"
                >
                    <SwapIcon size={18} />
                </button>
            </div>

            {/* Gas, mileage and the optional manual distance */}
            <div className="flex flex-col gap-1.5">
                <div className="flex gap-2">
                    <div className="flex min-w-0 flex-1 basis-0 flex-col gap-1.5">
                        <label htmlFor="gasPrice" className="text-xs font-semibold text-muted">
                            Gas price
                        </label>
                        <div className="relative">
                            <span aria-hidden="true" className="pointer-events-none absolute top-3 left-[11px] text-[15px] leading-5 text-muted">$</span>
                            <input
                                type="number"
                                id="gasPrice"
                                inputMode="decimal"
                                step="0.01"
                                value={inputs.gasPrice}
                                onChange={handleChange}
                                className={`${numberFieldClass} pr-10 pl-[23px]`}
                            />
                            <span aria-hidden="true" className="pointer-events-none absolute top-3 right-2.5 text-xs leading-5 text-muted">/gal</span>
                        </div>
                    </div>
                    <div className="flex min-w-0 flex-1 basis-0 flex-col gap-1.5">
                        <label htmlFor="mileage" className="text-xs font-semibold text-muted">
                            Mileage
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                id="mileage"
                                inputMode="decimal"
                                value={inputs.mileage}
                                onChange={handleChange}
                                className={`${numberFieldClass} pr-11 pl-3`}
                            />
                            <span aria-hidden="true" className="pointer-events-none absolute top-3 right-2.5 text-xs leading-5 text-muted">mpg</span>
                        </div>
                    </div>
                    <div className="flex min-w-0 flex-1 basis-0 flex-col gap-1.5">
                        <label htmlFor="manualDistance" className="text-xs font-semibold text-muted">
                            Distance
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                id="manualDistance"
                                inputMode="decimal"
                                step="0.1"
                                value={inputs.manualDistance || ""}
                                onChange={handleChange}
                                aria-describedby="manualDistanceHint"
                                className={`${numberFieldClass} pr-8 pl-3`}
                                placeholder="—"
                            />
                            <span aria-hidden="true" className="pointer-events-none absolute top-3 right-2.5 text-xs leading-5 text-muted">mi</span>
                        </div>
                    </div>
                </div>
                <p id="manualDistanceHint" className="text-xs leading-[18px] text-muted">
                    Distance is optional (pickup to drop-off) and skips Google Maps.
                </p>
            </div>

            {/* Round trip */}
            <fieldset className="m-0 min-w-0 border-0 p-0">
                <legend className="sr-only">Trip type</legend>
                <div className="segmented">
                    <label>
                        <input
                            type="radio"
                            name="tripType"
                            value="one-way"
                            checked={!inputs.roundTripCheck}
                            onChange={handleTripTypeChange}
                        />
                        One way
                    </label>
                    <label>
                        <input
                            type="radio"
                            name="tripType"
                            value="round-trip"
                            checked={inputs.roundTripCheck}
                            onChange={handleTripTypeChange}
                        />
                        Round trip
                    </label>
                </div>
            </fieldset>

            {/* Submit */}
            <button type="button" onClick={onCalculate} disabled={isLoading} className="btn-pill">
                <span>
                    {isLoading ? "Calculating…" : "Calculate price"}
                    {!isLoading && <ArrowRightIcon size={18} />}
                </span>
            </button>
        </section>
    );
}

export default InputForm;
