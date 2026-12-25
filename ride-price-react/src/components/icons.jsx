// Small inline icons (Lucide-style strokes) so the UI needs no icon package.

function Icon({ size = 20, strokeWidth = 2, children, ...props }) {
    return (
        <svg
            aria-hidden="true"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            {...props}
        >
            {children}
        </svg>
    );
}

export function RouteIcon(props) {
    return (
        <Icon {...props}>
            <circle cx="6" cy="19" r="3" />
            <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
            <circle cx="18" cy="5" r="3" />
        </Icon>
    );
}

export function MoonIcon(props) {
    return (
        <Icon {...props}>
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </Icon>
    );
}

export function ArrowRightIcon(props) {
    return (
        <Icon strokeWidth={2.25} {...props}>
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
        </Icon>
    );
}

export function ArrowUpIcon(props) {
    return (
        <Icon strokeWidth={3} {...props}>
            <path d="M12 19V5" />
            <path d="m5 12 7-7 7 7" />
        </Icon>
    );
}

export function ArrowDownIcon(props) {
    return (
        <Icon strokeWidth={3} {...props}>
            <path d="M12 5v14" />
            <path d="m19 12-7 7-7-7" />
        </Icon>
    );
}

export function HomeIcon(props) {
    return (
        <Icon {...props}>
            <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
            <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        </Icon>
    );
}

export function CloseIcon(props) {
    return (
        <Icon {...props}>
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
        </Icon>
    );
}

export function SwapIcon(props) {
    return (
        <Icon {...props}>
            <path d="m21 16-4 4-4-4" />
            <path d="M17 20V4" />
            <path d="m3 8 4-4 4 4" />
            <path d="M7 4v16" />
        </Icon>
    );
}

export function PickupIcon({ size = 13, ...props }) {
    return (
        <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...props}>
            <polygon points="3 11 22 2 13 21 11 13 3 11" />
        </svg>
    );
}

export function DropoffIcon({ size = 13, ...props }) {
    return (
        <Icon size={size} strokeWidth={2.5} {...props}>
            <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
            <path d="M4 22v-7" />
        </Icon>
    );
}

export function SparkleIcon({ size = 11, ...props }) {
    return (
        <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z" />
        </svg>
    );
}
