import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { HomeIcon } from './icons';
import { usePlaceSuggestions } from '../hooks/usePlaceSuggestions';

/**
 * The line below the gas cost: a note about the numbers (`children`), and a
 * button that opens a field for the home address, where the drive behind My gas
 * cost starts and ends. Picking a suggestion saves it right away.
 */
function HomeSetting({ home, onChange, isMapsScriptLoaded, isDisabled, children }) {
    const [isEditing, setIsEditing] = useState(false);
    const [draft, setDraft] = useState('');
    const openButtonRef = useRef(null);

    // flushSync here and in open(), because the button and the field can only take
    // the focus once they are visible.
    const close = (focusOptions) => {
        flushSync(() => setIsEditing(false));
        openButtonRef.current.focus(focusOptions);
    };
    const inputRef = usePlaceSuggestions(isMapsScriptLoaded, (address) => {
        onChange(address);
        // Enter has closed the field already. After a click or a tap the button
        // gets the focus without an outline.
        if (isEditing) close({ focusVisible: false });
    });
    const open = () => {
        flushSync(() => {
            setDraft(home);
            setIsEditing(true);
        });
        inputRef.current.focus();
        inputRef.current.select();
    };

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                // From the field itself: moving through the suggestions with the
                // arrow keys fills it in without a change event.
                onChange(inputRef.current.value.trim());
                close();
            }}
            onKeyDown={(event) => event.key === 'Escape' && isEditing && close()}
        >
            <fieldset disabled={isDisabled} className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
                <legend className="sr-only">Home address</legend>
                <div className="flex items-center gap-3">
                    <p id="homeHint" className="min-w-0 flex-1 text-small text-balance text-muted">
                        {isEditing ? 'Saved only in this browser.' : children}
                    </p>
                    <div className="flex shrink-0 gap-1.5">
                        {isEditing ? (
                            <>
                                <button type="button" onClick={() => close()} className="chip chip-button">
                                    Cancel
                                </button>
                                <button type="submit" className="chip chip-button chip-main">
                                    {home && !draft.trim() ? 'Remove' : 'Save'}
                                </button>
                            </>
                        ) : (
                            <button type="button" ref={openButtonRef} onClick={open} className="chip chip-button">
                                <HomeIcon size={12} strokeWidth={2.25} />
                                {home ? 'Change home' : 'Set home'}
                            </button>
                        )}
                    </div>
                </div>

                {/* Below the buttons, so the list of suggestions never covers them. */}
                <div hidden={!isEditing} className="field flex h-[52px] items-center gap-2.5 rounded-[18px] px-3">
                    <span aria-hidden="true" className="trip-stop trip-home [--stop:24px]">
                        <HomeIcon size={13} strokeWidth={2.25} />
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col">
                        <label htmlFor="homeAddress" className="field-label text-micro tracking-[0.02em]">
                            Home
                        </label>
                        <input
                            type="text"
                            id="homeAddress"
                            ref={inputRef}
                            autoComplete="off"
                            value={draft}
                            onChange={(event) => setDraft(event.target.value)}
                            aria-describedby="homeHint"
                            className="field-text h-[22px] w-full min-w-0 bg-transparent"
                            placeholder="Start typing your address"
                        />
                    </div>
                </div>
            </fieldset>
        </form>
    );
}

export default HomeSetting;
