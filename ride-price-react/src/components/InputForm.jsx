import React, { useEffect, useRef } from "react";
import CalculateButton from "./CalculateButton";
import { DropoffIcon, PickupIcon, SparkleIcon, SwapIcon } from "./icons";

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
            className={`glass flex flex-col gap-3.5 rounded-[28px] p-[18px] ${className}`}
        >
            {/* Ride text. The field takes any height that is left over in the card. */}
            <div className="flex grow flex-col gap-2">
                <div className="flex min-h-[26px] items-center justify-between gap-3">
                    <label htmlFor="rideText" className="text-title font-bold tracking-[-0.015em]">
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
                    rows="3"
                    className="field field-text field-sizing-content min-h-[82px] w-full grow resize-none rounded-2xl px-3 py-2.5"
                    placeholder="e.g. Ride from UB North Campus to Niagara Falls around 10 am"
                />
            </div>

            <div className="flex items-center gap-3" aria-hidden="true">
                <span className="h-px flex-1 bg-[var(--line)]" />
                <span className="text-small font-medium text-subtle">or enter the route</span>
                <span className="h-px flex-1 bg-[var(--line)]" />
            </div>

            {/* Pickup and drop-off */}
            <div className="flex items-center gap-2.5">
                <div className="field min-w-0 flex-1 rounded-[18px]">
                    <div className="flex h-[52px] items-center gap-2.5 px-3">
                        <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--pin-start)] text-white">
                            <PickupIcon size={11} />
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col">
                            <label htmlFor="startPointInput" className="field-label text-micro tracking-[0.02em]">
                                Pickup
                            </label>
                            <input
                                type="text"
                                id="startPointInput"
                                ref={startInputRef}
                                autoComplete="off"
                                value={inputs.startPointInput}
                                onChange={handleChange}
                                className="field-text h-[22px] w-full min-w-0 bg-transparent"
                                placeholder="e.g. UB North Campus, airport"
                            />
                        </div>
                    </div>
                    <div className="ml-[46px] h-px bg-[var(--input-line)]" />
                    <div className="flex h-[52px] items-center gap-2.5 px-3">
                        <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--pin-end)] text-white">
                            <DropoffIcon size={11} />
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col">
                            <label htmlFor="destinationInput" className="field-label text-micro tracking-[0.02em]">
                                Drop-off
                            </label>
                            <input
                                type="text"
                                id="destinationInput"
                                ref={endInputRef}
                                autoComplete="off"
                                value={inputs.destinationInput}
                                onChange={handleChange}
                                className="field-text h-[22px] w-full min-w-0 bg-transparent"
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
            <div className="@container flex flex-col gap-1.5">
                <div className="flex gap-2">
                    <div className="flex min-w-0 flex-1 basis-0 flex-col gap-1">
                        <label htmlFor="gasPrice" className="field-label text-small">
                            Gas price
                        </label>
                        <div className="relative">
                            <span aria-hidden="true" className="field-unit left-3 text-body">$</span>
                            <input
                                type="number"
                                id="gasPrice"
                                inputMode="decimal"
                                step="0.01"
                                value={inputs.gasPrice}
                                onChange={handleChange}
                                className="field field-number field-text pr-10 pl-[23px] @max-[350px]:pr-1"
                            />
                            <span aria-hidden="true" className="field-unit right-3 text-small @max-[350px]:hidden">/gal</span>
                        </div>
                    </div>
                    <div className="flex min-w-0 flex-1 basis-0 flex-col gap-1">
                        <label htmlFor="mileage" className="field-label text-small">
                            Mileage
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                id="mileage"
                                inputMode="decimal"
                                value={inputs.mileage}
                                onChange={handleChange}
                                className="field field-number field-text pr-11 pl-3 @max-[350px]:pr-1"
                            />
                            <span aria-hidden="true" className="field-unit right-3 text-small @max-[350px]:hidden">mpg</span>
                        </div>
                    </div>
                    <div className="flex min-w-0 flex-1 basis-0 flex-col gap-1">
                        <label htmlFor="manualDistance" className="field-label text-small">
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
                                className="field field-number field-text pr-8 pl-3 @max-[350px]:pr-1"
                                placeholder="—"
                            />
                            <span aria-hidden="true" className="field-unit right-3 text-small @max-[350px]:hidden">mi</span>
                        </div>
                    </div>
                </div>
                <p id="manualDistanceHint" className="text-small text-muted">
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
            <CalculateButton isLoading={isLoading} onClick={onCalculate} />
        </section>
    );
}

export default InputForm;
