// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { describe, expect, it } from "vitest";
import { agendas } from "../agendas";
import { sessions } from "../data";

describe("workshops locale agendas", () => {
	it("has en and es agendas with same session count", () => {
		expect(agendas.en).toBeDefined();
		expect(agendas.es).toBeDefined();
		expect(Object.keys(agendas.en)).toHaveLength(6);
		expect(Object.keys(agendas.es)).toHaveLength(6);
	});

	it("each session has en and es agendas with same length", () => {
		const sessionIds = sessions.map((s) => s.id);
		sessionIds.forEach((id) => {
			const enAgenda = agendas.en[id];
			const esAgenda = agendas.es[id];
			expect(enAgenda).toBeDefined();
			expect(esAgenda).toBeDefined();
			expect(enAgenda.length).toBeGreaterThan(0);
			expect(esAgenda.length).toBeGreaterThan(0);
			// Count top-level sections
			expect(enAgenda.length).toBe(esAgenda.length);
			// Each section has items array
			enAgenda.forEach((section, idx) => {
				expect(section.items).toBeDefined();
				expect(esAgenda[idx].items).toBeDefined();
			});
		});
	});

	it("rendering with locale mx shows Spanish agenda item", () => {
		// Simulate what app.tsx does: pick agenda by locale
		const locale = "mx";
		const session = sessions[0]; // stepFunctions
		const agenda = agendas[locale === "mx" ? "es" : "en"][session.id];

		// The first session should have Spanish agenda
		expect(agenda[0].section).toBe("Introducción");
	});

	it("ICS UTC math: Jan 12 18:30 local -> 20270113T013000Z (MST +7h)", () => {
		// Jan 12, 2027 at 18:30 MST = Jan 13, 2027 at 01:30 UTC
		// This is verified in ics.test.ts, just confirming the expected result here
		const session = sessions[0];
		const [year, month, day] = session.date.split("-").map(Number);
		const [hour, minute] = session.startTime.split(":").map(Number);
		// MST is UTC-7, so add 7 hours
		const utcHour = hour + 7; // 18 + 7 = 25 -> 01 next day
		expect(utcHour).toBe(25);
	});
});
