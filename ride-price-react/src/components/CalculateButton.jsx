import { useRef } from 'react';
import { squeeze } from '../utils/squeeze';
import { ArrowRightIcon } from './icons';

/**
 * The form's main action, a glass pill that squeezes once when a mouse or the
 * keyboard gets to it or a finger taps it.
 */
function CalculateButton({ isLoading, onClick }) {
    const buttonRef = useRef(null);
    const play = () => squeeze(buttonRef.current);

    // The wrapper keeps its size, so the glass can't slip out from under the mouse
    // and start over.
    return (
        <div onPointerEnter={play} onFocus={(event) => event.target.matches(':focus-visible') && play()}>
            <button ref={buttonRef} type="button" onClick={onClick} disabled={isLoading} className="btn-pill">
                <span className="btn-pill-label">
                    {isLoading ? 'Calculating…' : 'Calculate price'}
                    {!isLoading && <ArrowRightIcon size={17} />}
                </span>
            </button>
        </div>
    );
}

export default CalculateButton;
