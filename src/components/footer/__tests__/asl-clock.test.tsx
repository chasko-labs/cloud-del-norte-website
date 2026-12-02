// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AslClock, {
	ASL_REVEAL_MS,
	aslClockLabel,
	aslDigitSources,
	msUntilNextMinute,
	zonedHHMM,
} from "../asl-clock";

// 2026-03-05 20:07 UTC is 13:07 in America/Denver (MST, UTC-7).
const WINTER = new Date("2026-03-05T20:07:00Z");
// 2026-07-04 18:30 UTC is 12:30 in America/Denver (MDT, UTC-6).
const SUMMER = new Date("2026-07-04T18:30:00Z");

describe("aslDigitSources", () => {
	it("maps HHMM in the El Paso zone to asl-<n>.webp files, left to right", () => {
		expect(aslDigitSources(WINTER)).toEqual([
			"/art/clock/asl-1.webp",
			"/art/clock/asl-3.webp",
			"/art/clock/asl-0.webp",
			"/art/clock/asl-7.webp",
		]);
	});

	it("follows daylight saving time in the El Paso zone", () => {
		expect(aslDigitSources(SUMMER)).toEqual([
			"/art/clock/asl-1.webp",
			"/art/clock/asl-2.webp",
			"/art/clock/asl-3.webp",
			"/art/clock/asl-0.webp",
		]);
	});

	it("uses 00 for midnight, not 24", () => {
		// 2026-03-06 07:05 UTC is 00:05 in Denver
		expect(zonedHHMM(new Date("2026-03-06T07:05:00Z"))).toEqual({
			hh: "00",
			mm: "05",
		});
	});
});

describe("aslClockLabel", () => {
	it("gives a concise screen-reader label with HH:MM in El Paso time", () => {
		expect(aslClockLabel(WINTER)).toBe("time in el paso 13:07");
		expect(aslClockLabel(SUMMER)).toBe("time in el paso 12:30");
	});
});

describe("msUntilNextMinute", () => {
	it("returns time to the next minute boundary plus a small cushion", () => {
		// 12:00:30.000 → 30s to the boundary
		expect(msUntilNextMinute(Date.UTC(2026, 0, 1, 12, 0, 30))).toBe(30_025);
	});

	it("never returns zero on an exact boundary", () => {
		expect(msUntilNextMinute(Date.UTC(2026, 0, 1, 12, 0, 0))).toBe(60_025);
	});
});

describe("AslClock component", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.setSystemTime(WINTER);
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("renders four hand images with empty alt text, decoded async", () => {
		const { container } = render(<AslClock />);
		const imgs = container.querySelectorAll("img");
		expect(imgs).toHaveLength(4);
		imgs.forEach((img) => {
			expect(img.getAttribute("alt")).toBe("");
			expect(img.getAttribute("decoding")).toBe("async");
			expect(img.getAttribute("width")).toBe("30");
			expect(img.getAttribute("height")).toBe("30");
		});
		expect(imgs[0]).toHaveAttribute("src", "/art/clock/asl-1.webp");
	});

	it("exposes one button labelled with the El Paso time", () => {
		render(<AslClock />);
		expect(
			screen.getByRole("button", { name: "time in el paso 13:07" }),
		).toBeInTheDocument();
	});

	it("draws a separator between the hour and minute digits", () => {
		const { container } = render(<AslClock />);
		expect(container.querySelectorAll(".cdn-footer-asl-sep")).toHaveLength(1);
	});

	it("reveals plain HH:MM on click and hides it after the reveal window", () => {
		const { container } = render(<AslClock />);
		const btn = screen.getByRole("button");
		expect(btn).not.toHaveAttribute("data-reveal");
		fireEvent.click(btn);
		expect(btn).toHaveAttribute("data-reveal");
		expect(container.querySelector(".cdn-footer-asl-plain")?.textContent).toBe(
			"13:07",
		);
		act(() => {
			vi.advanceTimersByTime(ASL_REVEAL_MS - 1);
		});
		expect(btn).toHaveAttribute("data-reveal");
		act(() => {
			vi.advanceTimersByTime(1);
		});
		expect(btn).not.toHaveAttribute("data-reveal");
	});

	it("updates the digits at the next minute boundary", () => {
		const { container } = render(<AslClock />);
		// mount at 20:07:00.000 schedules the next tick for 20:08:00.025
		act(() => {
			vi.advanceTimersByTime(60_025);
		});
		const imgs = container.querySelectorAll("img");
		expect(imgs[1]).toHaveAttribute("src", "/art/clock/asl-3.webp");
		expect(imgs[3]).toHaveAttribute("src", "/art/clock/asl-8.webp");
		expect(screen.getByRole("button")).toHaveAccessibleName(
			"time in el paso 13:08",
		);
	});

	it("stops the timer while the page is hidden and catches up when visible", () => {
		const setSpy = vi.spyOn(globalThis, "setTimeout");
		render(<AslClock />);
		const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
		setSpy.mockClear();
		act(() => {
			document.dispatchEvent(new Event("visibilitychange"));
		});
		// hidden: no new minute timer is scheduled
		expect(setSpy).not.toHaveBeenCalledWith(
			expect.any(Function),
			expect.any(Number),
		);
		hidden.mockReturnValue(false);
		vi.setSystemTime(new Date("2026-03-05T20:09:00Z"));
		act(() => {
			document.dispatchEvent(new Event("visibilitychange"));
		});
		expect(screen.getByRole("button")).toHaveAccessibleName(
			"time in el paso 13:09",
		);
		setSpy.mockRestore();
		hidden.mockRestore();
	});

	it("clears its timers on unmount", () => {
		const clearSpy = vi.spyOn(globalThis, "clearTimeout");
		const { unmount } = render(<AslClock />);
		unmount();
		expect(clearSpy).toHaveBeenCalled();
		clearSpy.mockRestore();
	});
});
