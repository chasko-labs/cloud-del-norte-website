// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import type { WorkshopSession } from "./data";

// generate an .ics file for a session, spanning the session's full hours
// Mountain Time in Jan and Feb 2027 is MST (UTC-7); DST starts 2027-03-14
// These dates are all in standard time (January-February 2027), so +7h is correct.
export function generateIcsFile(session: WorkshopSession): string {
	const [year, month, day] = session.date.split("-").map(Number);
	const [hour, minute] = session.startTime.split(":").map(Number);
	const startUtc = new Date(
		Date.UTC(year, month - 1, day, hour, minute) + 7 * 60 * 60 * 1000,
	);
	const endUtc = new Date(startUtc.getTime() + session.hours * 60 * 60 * 1000);

	const fmt = (d: Date) =>
		d
			.toISOString()
			.replace(/[-:]/g, "")
			.replace(/\.\d{3}Z$/, "Z");

	return [
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//Cloud del Norte//Workshop Calendar//EN",
		"BEGIN:VEVENT",
		`UID:${session.date}-${session.id.toLowerCase()}@clouddelnorte.org`,
		`DTSTAMP:${fmt(new Date())}`,
		`DTSTART:${fmt(startUtc)}`,
		`DTEND:${fmt(endUtc)}`,
		`SUMMARY:${session.title}`,
		`DESCRIPTION:Workshop URL: ${session.workshopUrl}`,
		`LOCATION:${session.meetUrl}`,
		"END:VEVENT",
		"END:VCALENDAR",
	].join("\r\n");
}

export function generateIcsBlob(session: WorkshopSession): Blob {
	return new Blob([generateIcsFile(session)], {
		type: "text/calendar;charset=utf-8",
	});
}
