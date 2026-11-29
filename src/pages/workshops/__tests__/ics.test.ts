// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { describe, expect, test } from "vitest";
import { sessions } from "../data";
import { generateIcsFile } from "../ics";

function field(ics: string, name: string): string {
	const line = ics.split("\r\n").find((l) => l.startsWith(`${name}:`));
	if (!line) throw new Error(`missing ${name}`);
	return line.slice(name.length + 1);
}

describe("calendar export", () => {
	test("Mountain Time start converts to UTC by adding 7 hours (MST)", () => {
		const step = sessions[0];
		const ics = generateIcsFile(step);
		// 2027-01-12 18:30 MST is 2027-01-13 01:30 UTC
		expect(field(ics, "DTSTART")).toBe("20270113T013000Z");
	});

	test("end time spans the session's full hours", () => {
		sessions.forEach((s) => {
			const ics = generateIcsFile(s);
			const start = Date.parse(
				field(ics, "DTSTART").replace(
					/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/,
					"$1-$2-$3T$4:$5:$6Z",
				),
			);
			const end = Date.parse(
				field(ics, "DTEND").replace(
					/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/,
					"$1-$2-$3T$4:$5:$6Z",
				),
			);
			expect((end - start) / 3600000).toBe(s.hours);
		});
	});

	test("location is the Google Meet link, not a Jitsi room", () => {
		sessions.forEach((s) => {
			const ics = generateIcsFile(s);
			expect(field(ics, "LOCATION")).toBe(s.meetUrl);
			expect(ics).not.toMatch(/jitsi/i);
		});
	});
});
