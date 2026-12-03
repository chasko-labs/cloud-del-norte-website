// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

/**
 * Player volume controls and the next-station button.
 *
 * Renders the real PersistentPlayer. No network: fetch never settles, the
 * media element methods are stubbed, and reachability is mocked to "ok".
 * STREAMS is shuffled once per module load, so every expectation is computed
 * from the imported array and a starting station is written to sessionStorage
 * before render. Nothing depends on which station comes first.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
	afterAll,
	afterEach,
	beforeAll,
	beforeEach,
	describe,
	expect,
	it,
	vi,
} from "vitest";
import { LocaleProvider } from "../../../contexts/locale-context";
import { savePlayerState } from "../../../lib/player-persist";
import { STREAMS } from "../../../lib/streams-order";
import PersistentPlayer from "../index";

vi.mock("../../../lib/streams-reachability", () => ({
	checkReachability: vi.fn().mockResolvedValue("ok"),
}));

function persistStation(index: number) {
	const s = STREAMS[index];
	savePlayerState({
		stationKey: s.key,
		stationUrl: s.url,
		stationLabel: s.label,
		metaUrl: s.metaUrl,
	});
}

function renderPlayer() {
	return render(
		<LocaleProvider locale="us">
			<PersistentPlayer />
		</LocaleProvider>,
	);
}

// jsdom has no EventSource. The stream metadata effect only needs these methods.
class EventSourceMock {
	addEventListener() {}
	close() {}
}

// keep one stub for the file; per-test unstubbing races station-swap effects
beforeAll(() => {
	vi.stubGlobal("EventSource", EventSourceMock);
});

afterAll(() => {
	vi.unstubAllGlobals();
});

function getAudio(container: HTMLElement): HTMLAudioElement {
	const audio = container.querySelector("audio");
	if (!audio) throw new Error("player rendered no <audio> element");
	return audio;
}

function getSlider(): HTMLInputElement {
	return screen.getByRole("slider", {
		name: "volume",
	}) as HTMLInputElement;
}

describe("persistent player volume and mute", () => {
	beforeEach(() => {
		sessionStorage.clear();
		// fetch never settles: no real streams or feeds are reached
		vi.stubGlobal(
			"fetch",
			vi.fn(() => new Promise(() => {})),
		);
		vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
		vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
		vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
	});

	afterEach(() => {
		vi.restoreAllMocks();
		sessionStorage.clear();
	});

	it("renders a labeled volume slider that starts at full volume", () => {
		persistStation(0);
		renderPlayer();
		const slider = getSlider();
		expect(slider.type).toBe("range");
		expect(slider.min).toBe("0");
		expect(slider.max).toBe("100");
		expect(slider.value).toBe("100");
	});

	it("renders a mute button whose name reads mute while sound is on", () => {
		persistStation(0);
		renderPlayer();
		expect(screen.getByRole("button", { name: "mute" })).toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "unmute" })).toBeNull();
	});

	it("applies the slider level to the audio element", () => {
		persistStation(0);
		const { container } = renderPlayer();
		const audio = getAudio(container);
		expect(audio.volume).toBe(1);

		fireEvent.change(getSlider(), { target: { value: "40" } });

		expect(audio.volume).toBeCloseTo(0.4, 5);
		expect(audio.muted).toBe(false);
	});

	it("mute and unmute toggle the element and keep the level", () => {
		persistStation(0);
		const { container } = renderPlayer();
		const audio = getAudio(container);
		fireEvent.change(getSlider(), { target: { value: "70" } });

		fireEvent.click(screen.getByRole("button", { name: "mute" }));
		expect(audio.muted).toBe(true);
		expect(screen.getByRole("button", { name: "unmute" })).toBeInTheDocument();
		expect(getSlider().getAttribute("aria-valuetext")).toBe("muted");

		fireEvent.click(screen.getByRole("button", { name: "unmute" }));
		expect(audio.muted).toBe(false);
		expect(audio.volume).toBeCloseTo(0.7, 5);
		expect(screen.getByRole("button", { name: "mute" })).toBeInTheDocument();
	});

	it("keeps slider and mute coherent at zero", () => {
		persistStation(0);
		const { container } = renderPlayer();
		const audio = getAudio(container);

		fireEvent.change(getSlider(), { target: { value: "0" } });

		expect(audio.volume).toBe(0);
		expect(audio.muted).toBe(true);
		expect(getSlider().value).toBe("0");
		expect(screen.getByRole("button", { name: "unmute" })).toBeInTheDocument();
	});

	it("unmuting from zero restores the last audible level", () => {
		persistStation(0);
		const { container } = renderPlayer();
		const audio = getAudio(container);
		fireEvent.change(getSlider(), { target: { value: "55" } });
		fireEvent.change(getSlider(), { target: { value: "0" } });

		fireEvent.click(screen.getByRole("button", { name: "unmute" }));

		expect(audio.muted).toBe(false);
		expect(audio.volume).toBeCloseTo(0.55, 5);
		expect(getSlider().value).toBe("55");
	});

	it("moving the slider while muted unmutes at the new level", () => {
		persistStation(0);
		const { container } = renderPlayer();
		const audio = getAudio(container);
		fireEvent.click(screen.getByRole("button", { name: "mute" }));
		expect(audio.muted).toBe(true);

		fireEvent.change(getSlider(), { target: { value: "30" } });

		expect(audio.muted).toBe(false);
		expect(audio.volume).toBeCloseTo(0.3, 5);
	});

	it("keeps the volume on a new audio element after a radio to podcast swap", async () => {
		// a radio station whose next station is a podcast
		const before = STREAMS.findIndex(
			(s, i) =>
				s.type !== "podcast" &&
				STREAMS[(i + 1) % STREAMS.length].type === "podcast",
		);
		expect(before).toBeGreaterThanOrEqual(0);
		persistStation(before);
		const { container } = renderPlayer();
		const firstAudio = getAudio(container);
		fireEvent.change(getSlider(), { target: { value: "25" } });
		fireEvent.click(screen.getByRole("button", { name: "mute" }));

		fireEvent.click(screen.getByRole("button", { name: "next station" }));

		await waitFor(() => {
			expect(getAudio(container)).not.toBe(firstAudio);
		});
		const swapped = getAudio(container);
		expect(swapped.volume).toBeCloseTo(0.25, 5);
		expect(swapped.muted).toBe(true);
	});

	it("applies the slider to the podcast element when mounted directly on a podcast", () => {
		const podcastIndex = STREAMS.findIndex((s) => s.type === "podcast");
		persistStation(podcastIndex);
		const { container } = renderPlayer();
		fireEvent.change(getSlider(), { target: { value: "60" } });
		expect(getAudio(container).volume).toBeCloseTo(0.6, 5);
	});
});

describe("next station button", () => {
	beforeEach(() => {
		sessionStorage.clear();
		vi.stubGlobal(
			"fetch",
			vi.fn(() => new Promise(() => {})),
		);
		vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
		vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
		vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
	});

	afterEach(() => {
		vi.restoreAllMocks();
		sessionStorage.clear();
	});

	it("exposes a visible 'next' label inside a button named next station", () => {
		persistStation(0);
		renderPlayer();
		const button = screen.getByRole("button", { name: "next station" });
		expect(button.classList.contains("cdn-pp__btn--skip")).toBe(true);
		const label = button.querySelector(".cdn-pp__skip-label");
		expect(label?.textContent).toBe("next");
	});

	it("shows the next station name under the button", () => {
		persistStation(0);
		renderPlayer();
		const next = STREAMS[1 % STREAMS.length];
		const hint = document.querySelector(".cdn-pp__next-hint");
		expect(hint?.textContent).toBe(`${next.key.slice(0, 4).toUpperCase()} ›`);
	});

	it("advances to the following station on click", async () => {
		persistStation(0);
		renderPlayer();
		// after one skip the current station is STREAMS[1], so the hint names STREAMS[2]
		const afterNext = STREAMS[2 % STREAMS.length];
		fireEvent.click(screen.getByRole("button", { name: "next station" }));
		await waitFor(() => {
			expect(document.querySelector(".cdn-pp__next-hint")?.textContent).toBe(
				`${afterNext.key.slice(0, 4).toUpperCase()} ›`,
			);
		});
	});

	it("keeps the light and dark style hooks for the button, hint and focus ring", () => {
		// vitest runs from the repo root (npm test), so this path is stable
		const css = readFileSync(
			resolve(process.cwd(), "src/components/persistent-player/styles.css"),
			"utf8",
		);
		// light mode: solid ink fill, cream text
		expect(css).toMatch(/\.cdn-pp__btn--skip \{[^}]*background: #2c1a0e/);
		// dark mode: solid off-white fill, navy text
		expect(css).toMatch(
			/\.awsui-dark-mode \.cdn-pp__btn--skip \{[^}]*background: #f5f5f5/,
		);
		expect(css).toMatch(/\.cdn-pp__btn--skip:hover/);
		expect(css).toMatch(
			/\.cdn-pp__btn--skip:focus-visible \{\s*outline: 3px solid #1a0f06/,
		);
		expect(css).toMatch(
			/\.awsui-dark-mode \.cdn-pp__btn--skip:focus-visible \{\s*outline: 3px solid #ffd54a/,
		);
		expect(css).toMatch(/\.cdn-pp__next-hint \{\s*font-size: 11px/);
		// light mode metadata uses ink instead of pale station colors
		expect(css).toMatch(
			/:root:not\(\.awsui-dark-mode\) \.cdn-pp__label \{[^}]*color: #2c1a0e/,
		);
		expect(css).toMatch(
			/\.cdn-pp__geo \{[^}]*color: var\(--cdn-color-text-medium, #5a3a1e\)/,
		);
	});
});
