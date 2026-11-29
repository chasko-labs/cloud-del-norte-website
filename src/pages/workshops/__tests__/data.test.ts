// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";
import { sessions } from "../data";

const ROOT = resolve(__dirname, "../../../..");

const EXPECTED_MEET = {
	"2027-01-12": "https://meet.google.com/tya-umov-sau",
	"2027-01-19": "https://meet.google.com/mwc-jpov-rar",
	"2027-01-26": "https://meet.google.com/diu-qobo-ydp",
	"2027-02-02": "https://meet.google.com/rem-gahh-wmy",
	"2027-02-09": "https://meet.google.com/sis-raso-usq",
	"2027-02-16": "https://meet.google.com/dfx-xajs-uhq",
};

describe("workshops data", () => {
	test("sessions array has 6 entries", () => {
		expect(sessions).toHaveLength(6);
	});

	test("each session is on a Tuesday", () => {
		sessions.forEach((s) => {
			expect(new Date(`${s.date}T12:00:00`).getDay()).toBe(2);
		});
	});

	test("hours match the schedule", () => {
		expect(sessions.map((s) => s.hours)).toEqual([3, 4, 4, 2, 1, 4]);
	});

	test("start times match the schedule", () => {
		expect(sessions.map((s) => s.startTime)).toEqual([
			"18:30",
			"17:30",
			"17:30",
			"18:30",
			"18:30",
			"17:30",
		]);
	});

	test("each session has a valid workshop URL", () => {
		sessions.forEach((s) => {
			expect(() => new URL(s.workshopUrl)).not.toThrow();
		});
	});

	test("each session links to its Google Meet room, never Jitsi", () => {
		sessions.forEach((s) => {
			expect(s.meetUrl).toBe(
				EXPECTED_MEET[s.date as keyof typeof EXPECTED_MEET],
			);
			expect(s.meetUrl).not.toMatch(/jitsi/i);
		});
	});

	test("each session has a non-empty agenda", () => {
		sessions.forEach((s) => {
			expect(s.agenda.length).toBeGreaterThan(0);
			s.agenda.forEach((section) => {
				expect(section.section).not.toBe("");
			});
		});
	});

	test("agenda sections contain no emoji or leading symbols", () => {
		sessions.forEach((s) => {
			s.agenda.forEach((section) => {
				expect(section.section).toMatch(/^[A-Za-z0-9]/);
			});
		});
	});

	test("join slugs are unique and have a redirect page", () => {
		const slugs = sessions.map((s) => s.joinSlug);
		expect(new Set(slugs).size).toBe(slugs.length);
		sessions.forEach((s) => {
			const page = resolve(ROOT, "public/join", s.joinSlug, "index.html");
			expect(existsSync(page), page).toBe(true);
			const html = readFileSync(page, "utf8");
			expect(html).toContain(s.meetUrl);
			expect(html).not.toMatch(/jitsi/i);
		});
	});
});
