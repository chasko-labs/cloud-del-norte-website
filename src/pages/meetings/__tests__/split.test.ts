// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { describe, expect, it } from "vitest";
import { type meeting, variationsData } from "../data";
import { splitMeetings } from "../split";

const NOW = new Date("2026-11-30T20:00:00Z");
const base: meeting = {
	name: "x",
	presenters: "",
	happened: "false",
	ondemand: "no",
	eventlink: "",
};

describe("splitMeetings", () => {
	it("puts every meeting in exactly one tab", () => {
		const { upcoming, past } = splitMeetings(variationsData, NOW);
		expect(upcoming.length + past.length).toBe(variationsData.length);
		for (const m of upcoming) expect(past).not.toContain(m);
	});

	it("upcoming is ember plus open weights plus the six SA Pro sessions, soonest first", () => {
		const { upcoming } = splitMeetings(variationsData, NOW);
		expect(upcoming.map((m) => m.scheduledDate)).toEqual([
			"2026-12-17",
			"2026-12-26",
			"2027-01-12",
			"2027-01-19",
			"2027-01-26",
			"2027-02-02",
			"2027-02-09",
			"2027-02-16",
		]);
	});

	it("a dated meeting marked happened false moves to past once it ends", () => {
		const aug = {
			...base,
			scheduledDate: "2026-08-30",
			scheduledTime: "14:00",
		};
		expect(splitMeetings([aug], NOW).past).toEqual([aug]);
	});

	it("a session stays upcoming until its end time", () => {
		const s = {
			...base,
			scheduledDate: "2027-01-12",
			scheduledTime: "18:30",
			durationMinutes: 180,
		};
		expect(
			splitMeetings([s], new Date("2027-01-13T04:00:00Z")).upcoming,
		).toEqual([s]);
		expect(splitMeetings([s], new Date("2027-01-13T04:31:00Z")).past).toEqual([
			s,
		]);
	});

	it("undated meetings follow the happened flag", () => {
		const old = { ...base, happened: "true" };
		const tbd = { ...base, name: "tbd" };
		const r = splitMeetings([old, tbd], NOW);
		expect(r.past).toEqual([old]);
		expect(r.upcoming).toEqual([tbd]);
	});
});

describe("SA Pro rsvp", () => {
	it("every SA Pro session rsvps on its own Meetup event", () => {
		const sa = variationsData.filter((m) =>
			m.scheduledDate?.startsWith("2027-"),
		);
		expect(sa).toHaveLength(6);
		for (const m of sa)
			expect(m.meetupRsvpUrl).toMatch(
				/^https:\/\/www\.meetup\.com\/clouddelnorte\/events\/\d+\/$/,
			);
		expect(new Set(sa.map((m) => m.meetupRsvpUrl)).size).toBe(6);
	});
});
