import { useShine } from '../hooks/useShine';
import { ArrowRightIcon } from './icons';

/** The form's main action, a glass pill that lights up when it is about to be used. */
function CalculateButton({ isLoading, onClick }) {
    const shineRef = useShine(isLoading);

    return (
        <div ref={shineRef} className="shine">
            <span aria-hidden="true" className="shine-halo" />
            <button type="button" onClick={onClick} disabled={isLoading} className="btn-pill">
                <span aria-hidden="true" className="shine-band" />
                <span className="btn-pill-label">
                    {isLoading ? 'Calculating…' : 'Calculate price'}
                    {!isLoading && <ArrowRightIcon size={18} />}
                </span>
            </button>
        </div>
    );
}

export default CalculateButton;
