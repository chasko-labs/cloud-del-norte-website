// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { describe, expect, test } from "vitest";
import { eveningAgenda, eveningAgendaEarlyStart, sessions } from "../data";

describe("workshops data", () => {
	test("sessions array has 6 entries", () => {
		expect(sessions).toHaveLength(6);
	});

	test("each session is on a Tuesday", () => {
		const tuesdays = sessions.map((s) => {
			const d = new Date(s.date);
			return d.getDay(); // 0=Sunday, 1=Monday, 2=Tuesday, etc.
		});
		expect(tuesdays.every((d) => d === 2)).toBe(true);
	});

	test("each session has valid URL", () => {
		sessions.forEach((s) => {
			expect(() => new URL(s.workshopUrl)).not.toThrow();
		});
	});

	test("4-hour sessions start at 17:30", () => {
		const fourHourSessions = sessions.filter((s) => s.hours === 4);
		expect(fourHourSessions.length).toBeGreaterThan(0);
		fourHourSessions.forEach((s) => {
			expect(s.startTime).toBe("17:30");
		});
	});

	test("session data structure is correct", () => {
		sessions.forEach((s) => {
			expect(s).toHaveProperty("date");
			expect(s).toHaveProperty("title");
			expect(s).toHaveProperty("hours");
			expect(s).toHaveProperty("summary");
			expect(s).toHaveProperty("workshopUrl");
			expect(s).toHaveProperty("startTime");
		});
	});

	test("eveningAgenda has 5 entries", () => {
		expect(eveningAgenda).toHaveLength(5);
	});

	test("eveningAgenda entries have time and description", () => {
		eveningAgenda.forEach((item) => {
			expect(item).toHaveProperty("time");
			expect(item).toHaveProperty("description");
			// time should be in format HH:MM-HH:MM
			expect(item.time).toMatch(/^\d{2}:\d{2}-\d{2}:\d{2}$/);
		});
	});

	test("eveningAgendaEarlyStart has 5 entries", () => {
		expect(eveningAgendaEarlyStart).toHaveLength(5);
	});
});
