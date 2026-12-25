const DRAW_MS = 1700;
const POP_MS = 700;

// The same curve as cubic-bezier(0.65, 0, 0.35, 1).
const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

// A damped spring that goes about 10% past 1 before it settles there.
const spring = (t) => 1 - Math.exp(-6 * t) * (Math.cos(8 * t) + 0.75 * Math.sin(8 * t));

/**
 * Prepares a path to be cut at any share of its length. It goes by distance,
 * not by point, so a line grows evenly even where the points are far apart.
 */
function createPathCutter(path) {
    const distances = [0];
    for (let i = 1; i < path.length; i++) {
        const from = path[i - 1];
        const north = path[i].lat() - from.lat();
        const east = (path[i].lng() - from.lng()) * Math.cos((from.lat() * Math.PI) / 180);
        distances.push(distances[i - 1] + Math.hypot(north, east));
    }

    return (share) => {
        const length = share * distances.at(-1);
        const next = distances.findIndex((distance) => distance > length);
        if (next === -1) return path;

        const from = path[next - 1];
        const t = (length - distances[next - 1]) / (distances[next] - distances[next - 1]);
        const tip = {
            lat: from.lat() + (path[next].lat() - from.lat()) * t,
            lng: from.lng() + (path[next].lng() - from.lng()) * t,
        };
        return [...path.slice(0, next), tip];
    };
}

/**
 * Puts a driving route on a map: a line, a ring at the pickup and a dot at the
 * drop-off. Only the ring shows at first. `draw` runs the line from the pickup
 * to the drop-off, where the dot pops in; `finish` shows all of it at once.
 *
 * @param {google.maps.Map} map
 * @param {google.maps.DirectionsRoute} route
 * @param {{ line: string, start: string, end: string, surface: string }} colors
 */
export function createRouteDrawing(map, route, colors) {
    const { Polyline, SymbolPath } = window.google.maps;

    // The steps hold the exact path. `overview_path` cuts corners when zoomed in.
    const path = route.legs.flatMap((leg) => leg.steps.flatMap((step) => step.path));
    const cutPath = createPathCutter(path);

    const line = new Polyline({
        map,
        clickable: false,
        strokeColor: colors.line,
        strokeOpacity: 0.9,
        strokeWeight: 5,
        zIndex: 1,
    });
    // The pins sit on a line of their own, an invisible one along the whole
    // route, so they don't move while the visible line grows.
    const pins = new Polyline({ map, path, clickable: false, strokeOpacity: 0, zIndex: 2 });

    const pin = (radius, border, fillColor, strokeColor) => ({
        path: SymbolPath.CIRCLE,
        scale: radius,
        fillColor,
        fillOpacity: 1,
        strokeColor,
        strokeOpacity: 1,
        strokeWeight: border,
    });
    const startPin = { icon: pin(7, 4, colors.surface, colors.start), offset: '0%' };
    const setEndPin = (size) => {
        const endPin = { icon: pin(9 * size, 3 * size, colors.end, colors.surface), offset: '100%' };
        pins.set('icons', size > 0 ? [startPin, endPin] : [startPin]);
    };
    setEndPin(0);

    let frame = 0;
    const animate = (duration, update, onEnd) => {
        let start;
        const tick = (now) => {
            start ??= now;
            const progress = Math.min((now - start) / duration, 1);
            update(progress);
            if (progress < 1) frame = requestAnimationFrame(tick);
            else onEnd?.();
        };
        frame = requestAnimationFrame(tick);
    };

    return {
        draw() {
            animate(
                DRAW_MS,
                (progress) => line.setPath(cutPath(easeInOut(progress))),
                () => animate(POP_MS, (progress) => setEndPin(spring(progress)))
            );
        },
        finish() {
            cancelAnimationFrame(frame);
            line.setPath(path);
            setEndPin(1);
        },
    };
}
