import { useEffect, useRef, useState } from "react";

// Footer time drawn as ASL number handshapes (public/art/clock/asl-<n>.webp).
// Ported from blender-asl-cheremes examples/sign-demo/asl-clock.ts. The React
// version replaces that file's DOM-mount side effect with a component.

/** Same zone as the text clock beside it (military-clock.tsx). */
export const ASL_CLOCK_ZONE = "America/Denver";
export const ASL_REVEAL_MS = 3000;
const ART_BASE = "/art/clock/";
const HAND_PX = 30;

/** 24-hour HH and MM in the El Paso zone. */
export function zonedHHMM(date: Date): { hh: string; mm: string } {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: ASL_CLOCK_ZONE,
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23",
	}).formatToParts(date);
	const pick = (type: string): string =>
		parts.find((p) => p.type === type)?.value ?? "00";
	return { hh: pick("hour"), mm: pick("minute") };
}

/** Four image URLs for HHMM, left to right. */
export function aslDigitSources(date: Date): string[] {
	const { hh, mm } = zonedHHMM(date);
	return `${hh}${mm}`.split("").map((d) => `${ART_BASE}asl-${d}.webp`);
}

/** Screen-reader label. The text is HH:MM so the spoken value matches the reveal. */
export function aslClockLabel(date: Date): string {
	const { hh, mm } = zonedHHMM(date);
	return `time in el paso ${hh}:${mm}`;
}

/** Milliseconds until the next minute starts, plus a small cushion so the timer fires after the boundary. */
export function msUntilNextMinute(nowMs: number): number {
	const rest = 60_000 - (((nowMs % 60_000) + 60_000) % 60_000);
	return (rest === 0 ? 60_000 : rest) + 25;
}

export default function AslClock() {
	const [date, setDate] = useState(() => new Date());
	const [revealed, setRevealed] = useState(false);
	const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
		undefined,
	);

	// Update on minute boundaries only. Stop the timer while the page is hidden.
	useEffect(() => {
		let timer: ReturnType<typeof setTimeout> | undefined;

		const stop = () => {
			if (timer !== undefined) clearTimeout(timer);
			timer = undefined;
		};
		const schedule = () => {
			timer = setTimeout(tick, msUntilNextMinute(Date.now()));
		};
		function tick() {
			setDate(new Date());
			schedule();
		}
		const onVisibility = () => {
			stop();
			if (!document.hidden) {
				setDate(new Date());
				schedule();
			}
		};

		if (!document.hidden) schedule();
		document.addEventListener("visibilitychange", onVisibility);
		return () => {
			stop();
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, []);

	useEffect(() => {
		return () => {
			if (hideTimer.current !== undefined) clearTimeout(hideTimer.current);
		};
	}, []);

	const onClick = () => {
		setRevealed(true);
		if (hideTimer.current !== undefined) clearTimeout(hideTimer.current);
		hideTimer.current = setTimeout(() => {
			hideTimer.current = undefined;
			setRevealed(false);
		}, ASL_REVEAL_MS);
	};

	const { hh, mm } = zonedHHMM(date);
	const sources = aslDigitSources(date);
	const hand = (src: string, key: string) => (
		<img
			key={key}
			className="cdn-footer-asl-hand"
			src={src}
			alt=""
			width={HAND_PX}
			height={HAND_PX}
			decoding="async"
		/>
	);

	return (
		<button
			type="button"
			className="cdn-footer-asl"
			aria-label={aslClockLabel(date)}
			data-reveal={revealed ? "" : undefined}
			onClick={onClick}
		>
			<span className="cdn-footer-asl-pill" aria-hidden="true">
				{hand(sources[0], "h1")}
				{hand(sources[1], "h2")}
				<span className="cdn-footer-asl-sep">
					<i />
					<i />
				</span>
				{hand(sources[2], "m1")}
				{hand(sources[3], "m2")}
			</span>
			<span className="cdn-footer-asl-plain" aria-hidden="true">
				{`${hh}:${mm}`}
			</span>
		</button>
	);
}
