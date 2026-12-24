import { useLayoutEffect, useRef, useState } from "react";
import { Grid } from "antd";
import { useAuth } from "../../context/AuthContext";
import TechText from "../ui/TechText/TechText";

const NAME = "Osama Assi";
const FONT_SIZE_REM = 1.75;

const ACCENT_VARS = [
    // "--color-ice-cyan",
    // "--color-sky-blue",
    // "--color-periwinkle",
    // "--color-soft-violet",
    // "--color-lavender-pink",
    "--color-red-variation-1",
    // "--color-muted-teal",
];

interface NameMetrics {
    fontSize: number; // px
    height: number; // px, same height the old h1 occupied
    width: number; // px, natural text width
    color: string; // computed text color
    accent: string; // hover square color
}

function Header() {
    const { user } = useAuth();
    const screen = Grid.useBreakpoint();

    // Invisible probe carrying the exact classes of the old <h1>.
    // It gives us the real text color, line-height and natural width.
    const probeRef = useRef<HTMLHeadingElement>(null);
    const [metrics, setMetrics] = useState<NameMetrics | null>(null);

    useLayoutEffect(() => {
        const probe = probeRef.current;
        if (!probe) return;

        // CSS variables live on <html>, not :root-scoped elsewhere
        const rootStyle = getComputedStyle(document.documentElement);

        // 1.75rem -> px
        const rootFontSize = parseFloat(rootStyle.fontSize);
        const fontSize = FONT_SIZE_REM * rootFontSize;

        // Same text color as the old h1 (text-primary)
        const probeStyle = getComputedStyle(probe);
        const color = probeStyle.color || rootStyle.color;

        // Same height the h1 took (its line-height)
        const lineHeight = parseFloat(probeStyle.lineHeight);
        const height = Number.isNaN(lineHeight)
            ? probe.getBoundingClientRect().height
            : lineHeight;

        // Natural, non-wrapping text width
        const width = probe.getBoundingClientRect().width;

        // Pick one accent color for the hover square (not the text)
        const accents = ACCENT_VARS.map((v) =>
            rootStyle.getPropertyValue(v).trim(),
        ).filter(Boolean);
        const accent =
            accents[Math.floor(Math.random() * accents.length)] ?? color;

        setMetrics({ fontSize, height, width, color, accent });
    }, []);

    const classes: string[] = [];

    if (!screen.md && user) {
        classes.push("mb-20");
    } else if (!user) {
        classes.push("mb-20");
    }

    return (
        <div className={`relative w-full ${classes.join(" ")}`}>
            <div className="w-full h-92 relative">
                <img
                    src="/cover.webp"
                    alt="cover"
                    className="w-full h-full object-cover object-[50%_60%]"
                />

                <div className="absolute bottom-4 left-8 translate-y-1/2 flex flex-col items-start">
                    <div className="w-50 h-50 rounded-full border-4 border-highlight overflow-hidden shadow-lg bg-light">
                        <img
                            src="/profile.jpeg"
                            alt={NAME}
                            className="w-full h-full object-cover object-[50%_30%]"
                        />
                    </div>

                    {/* Same margins as the old h1 (mt-2 mb-4) */}
                    <div className="mt-2 mb-4 relative">
                        {/* Probe: same classes as the old h1, out of flow and invisible */}
                        <h1
                            ref={probeRef}
                            aria-hidden="true"
                            className="text-4xl font-bold text-primary whitespace-nowrap absolute top-0 left-0 invisible pointer-events-none"
                        >
                            {NAME}
                        </h1>

                        {/* Fixed box: the canvas can never grow past the old h1 height */}
                        <div
                            role="heading"
                            aria-level={1}
                            aria-label={NAME}
                            className="relative overflow-visible"
                            style={{
                                height: metrics?.height ?? "2.25rem",
                                width: metrics?.width ?? "auto",
                            }}
                        >
                            {metrics && (
                                <TechText
                                    text={NAME}
                                    fontWeight={700}
                                    fontSize={metrics.fontSize}
                                    reveal="letter"
                                    dashLength={4}
                                    dashGap={2}
                                    specks={15}
                                    intro="none"
                                    introDuration={2}
                                    clickKick
                                    guides={false}
                                    fontFamily=""
                                    letterSpacing={-0.02}
                                    color={metrics.color}
                                    accentColor={metrics.accent}
                                    reach={200}
                                    softness={0.7}
                                    lineStyle="dashed"
                                    strokeWidth={1.5}
                                    speed={1}
                                    bounce={0.4}
                                    selection
                                    labels
                                    align="left"
                                    draggable={false}
                                    sweep
                                />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Header;
