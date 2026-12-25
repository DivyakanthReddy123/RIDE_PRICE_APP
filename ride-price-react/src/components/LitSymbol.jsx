// Solid shapes on a 24px grid, drawn in the paint they are given.
const SHAPES = {
    budget: (paint) => (
        <path
            fill={paint}
            fillRule="evenodd"
            d="M2.6 5.4A2.8 2.8 0 0 1 5.4 2.6h5.9c.74 0 1.46.3 1.98.82l7.3 7.3a2.8 2.8 0 0 1 0 3.96l-5.9 5.9a2.8 2.8 0 0 1-3.96 0l-7.3-7.3a2.8 2.8 0 0 1-.82-1.98V5.4Zm5 .4a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6Z"
        />
    ),
    standard: (paint) => (
        <path
            fill={paint}
            fillRule="evenodd"
            d="M8.55 3.4h6.9c1.24 0 2.34.8 2.72 1.98l1.24 3.86a3.1 3.1 0 0 1 1.99 2.9v6.36c0 1-.8 1.8-1.8 1.8h-.7c-1 0-1.8-.8-1.8-1.8v-.6H6.9v.6c0 1-.8 1.8-1.8 1.8h-.7c-1 0-1.8-.8-1.8-1.8v-6.36c0-1.32.83-2.45 1.99-2.9l1.24-3.86A2.86 2.86 0 0 1 8.55 3.4Zm-.86 2.64L6.76 8.95h10.48l-.93-2.91a.9.9 0 0 0-.86-.63h-6.9a.9.9 0 0 0-.86.63ZM6.6 11.9a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7Zm10.8 0a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7Z"
        />
    ),
    premium: (paint) => (
        <>
            <path
                fill={paint}
                d="M4.35 16.3 2.4 7.35c-.21-.95.8-1.71 1.65-1.23l3.62 2.04 3.25-4.78a1.3 1.3 0 0 1 2.16 0l3.25 4.78 3.62-2.04c.85-.48 1.86.28 1.65 1.23l-1.95 8.95a1.3 1.3 0 0 1-1.27 1.02H5.62a1.3 1.3 0 0 1-1.27-1.02Z"
            />
            <rect fill={paint} x="4.6" y="18.9" width="14.8" height="2.7" rx="1.35" />
        </>
    ),
    gas: (paint) => (
        <>
            <path
                fill={paint}
                fillRule="evenodd"
                d="M3.6 5a2.7 2.7 0 0 1 2.7-2.7h5.2A2.7 2.7 0 0 1 14.2 5v14.4h.3a1.15 1.15 0 1 1 0 2.3H3.3a1.15 1.15 0 1 1 0-2.3h.3V5Zm3.2-.2a.9.9 0 0 0-.9.9v2.9c0 .5.4.9.9.9H11a.9.9 0 0 0 .9-.9V5.7a.9.9 0 0 0-.9-.9H6.8Z"
            />
            <path
                fill="none"
                stroke={paint}
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M14.2 12.2h1.2a2 2 0 0 1 2 2v2.7a1.75 1.75 0 0 0 3.5 0V9.4c0-.55-.22-1.08-.6-1.47L17.6 5.2"
            />
        </>
    ),
};

/**
 * The symbol of a fare or of the gas cost: a solid shape that is lit from above,
 * with a bright line along its upper edges. Its colors are under "symbol" in
 * index.css. The ids in it are fixed, so a page can show each symbol once.
 *
 * @param {{ name: 'budget' | 'standard' | 'premium' | 'gas' }} props
 */
function LitSymbol({ name }) {
    const draw = SHAPES[name];
    const id = `symbol-${name}`;

    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className={`symbol ${id}`}>
            <defs>
                <linearGradient id={`${id}-color`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="var(--symbol-top)" />
                    <stop offset="1" stopColor="var(--symbol-bottom)" />
                </linearGradient>
                <linearGradient id={`${id}-light`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
                    <stop offset="0.55" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>
                {/* What is left of the shape when it moves down a little: its upper edges. */}
                <mask id={`${id}-edges`}>
                    {draw('#FFFFFF')}
                    <g transform="translate(0 0.7)">{draw('#000000')}</g>
                </mask>
            </defs>
            {draw(`url(#${id}-color)`)}
            <rect width="24" height="24" fill={`url(#${id}-light)`} mask={`url(#${id}-edges)`} />
        </svg>
    );
}

export default LitSymbol;
