// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import type { meeting } from "./data";

const DEFAULT_MINUTES = 120;

/** Denver UTC offset in hours for a date (MDT -6 from the second Sunday of March to the first Sunday of November, else MST -7). */
function denverOffset(date: string): number {
	const [y, m, d] = date.split("-").map(Number);
	const nthSunday = (month: number, n: number) => {
		const first = new Date(Date.UTC(y, month - 1, 1)).getUTCDay();
		return 1 + ((7 - first) % 7) + (n - 1) * 7;
	};
	const key = m * 100 + d;
	const start = 300 + nthSunday(3, 2);
	const end = 1100 + nthSunday(11, 1);
	return key >= start && key < end ? -6 : -7;
}

/** end instant of a meeting, or null when it has no date */
export function meetingEnd(m: meeting): Date | null {
	if (!m.scheduledDate) return null;
	const time = m.scheduledTime ?? "23:59";
	const [y, mo, d] = m.scheduledDate.split("-").map(Number);
	const [h, mi] = time.split(":").map(Number);
	const startUtc =
		Date.UTC(y, mo - 1, d, h, mi) - denverOffset(m.scheduledDate) * 3_600_000;
	const minutes = m.durationMinutes ?? (m.scheduledTime ? DEFAULT_MINUTES : 0);
	return new Date(startUtc + minutes * 60_000);
}

/**
 * Put every meeting in exactly one tab. A dated meeting is upcoming until it
 * ends. An undated one follows its happened flag. Ended or cancelled API
 * meetings are past. Upcoming is soonest first, past is newest first.
 */
export function splitMeetings(
	all: meeting[],
	now: Date = new Date(),
): { upcoming: meeting[]; past: meeting[] } {
	const upcoming: meeting[] = [];
	const past: meeting[] = [];
	const seen = new Set<string>();
	for (const m of all) {
		const key = `${m.name}|${m.scheduledDate ?? ""}`;
		if (seen.has(key)) continue;
		seen.add(key);
		const end = meetingEnd(m);
		const isPast =
			m.status === "ended" ||
			m.status === "cancelled" ||
			(end ? end.getTime() <= now.getTime() : m.happened !== "false");
		(isPast ? past : upcoming).push(m);
	}
	const t = (m: meeting) => meetingEnd(m)?.getTime() ?? 0;
	upcoming.sort((a, b) => t(a) - t(b));
	past.sort((a, b) => t(b) - t(a));
	return { upcoming, past };
}
