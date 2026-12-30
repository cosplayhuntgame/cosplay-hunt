import { useMemo } from "react";
import qrcode from "qrcode-generator";

// The three large squares in the corners are always 7 modules wide
const FINDER_SIZE = 7;

function createQrCode(text) {
    // Type 0 picks the smallest size that fits. M still works with 15% of it unreadable
    const qr = qrcode(0, "M");
    qr.addData(text);
    qr.make();
    return qr;
}

// Rounded square with a hole and a square dot in it, drawn in place of the modules
function Finder({ x, y }) {
    return (
        <>
            <rect
                x={x + 0.5}
                y={y + 0.5}
                width={6}
                height={6}
                rx={1.6}
                fill="none"
                stroke="currentColor"
                strokeWidth={1}
            />
            <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.5} fill="currentColor" />
        </>
    );
}

/** QR code as an SVG, in the text color. Has no margin, so leave some room around it. */
export function QrCode({ text, label, ...svgProps }) {
    const { size, dots } = useMemo(() => {
        const qr = createQrCode(text);
        const size = qr.getModuleCount();
        const last = size - FINDER_SIZE;
        const isFinder = (row, col) =>
            (row < FINDER_SIZE && (col < FINDER_SIZE || col >= last)) ||
            (row >= last && col < FINDER_SIZE);

        // One path for all dots, each drawn as two half circles
        let dots = "";
        for (let row = 0; row < size; row++) {
            for (let col = 0; col < size; col++) {
                if (qr.isDark(row, col) && !isFinder(row, col)) {
                    dots += `M${col} ${row + 0.5}a.5 .5 0 1 0 1 0a.5 .5 0 1 0-1 0`;
                }
            }
        }

        return { size, dots };
    }, [text]);

    return (
        <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} {...svgProps}>
            <path d={dots} fill="currentColor" />
            <Finder x={0} y={0} />
            <Finder x={size - FINDER_SIZE} y={0} />
            <Finder x={0} y={size - FINDER_SIZE} />
        </svg>
    );
}
