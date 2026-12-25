import { useRef, useState } from 'react';
import { CloseIcon } from '../components/icons';
import MyProfile from './MyProfile';

/**
 * Small button that opens the developer's profile card in a dialog. The card
 * is only mounted while the dialog is open.
 */
function DeveloperButton() {
    const dialogRef = useRef(null);
    const [isOpen, setIsOpen] = useState(false);

    const openDialog = () => {
        dialogRef.current.showModal();
        setIsOpen(true);
    };

    const closeDialog = () => dialogRef.current.close();

    // Clicks on the backdrop, or beside the card, land on the dialog itself.
    const handleDialogClick = (event) => {
        if (event.target === event.currentTarget) closeDialog();
    };

    return (
        <>
            <button
                type="button"
                aria-haspopup="dialog"
                onClick={openDialog}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[22px] border border-[var(--field-border)] bg-[var(--field-bg)] pr-4 pl-1.5 text-[13px] leading-5 font-semibold text-soft outline-none focus-visible:ring-3 focus-visible:ring-[var(--focus-ring)]"
            >
                {/* The profile photo, zoomed in on the head. */}
                <span
                    aria-hidden="true"
                    className="size-8 rounded-full bg-[#BFDDF8] bg-[url(/divya1.webp)] bg-size-[153%_auto] bg-position-[76%_28%] bg-no-repeat"
                />
                Meet the developer
            </button>

            {/* Escape closes the dialog too. The browser fires onClose a moment
                later, so check that the dialog wasn't reopened in between. */}
            <dialog
                ref={dialogRef}
                aria-labelledby="developer-title"
                onClick={handleDialogClick}
                onClose={() => setIsOpen(dialogRef.current.open)}
                className="m-auto overflow-visible bg-transparent backdrop:bg-black/60 backdrop:backdrop-blur-sm"
            >
                {isOpen && (
                    <>
                        <h2 id="developer-title" className="sr-only">
                            Meet the developer
                        </h2>
                        <button
                            type="button"
                            autoFocus
                            aria-label="Close"
                            onClick={closeDialog}
                            className="icon-btn mb-3 ml-auto outline-none focus-visible:ring-3 focus-visible:ring-[var(--focus-ring)]"
                        >
                            <CloseIcon />
                        </button>
                        <MyProfile />
                    </>
                )}
            </dialog>
        </>
    );
}

export default DeveloperButton;
