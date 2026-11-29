// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import Box from "@cloudscape-design/components/box";
import ColumnLayout from "@cloudscape-design/components/column-layout";
import Container from "@cloudscape-design/components/container";
import ContentLayout from "@cloudscape-design/components/content-layout";
import Header from "@cloudscape-design/components/header";
import Link from "@cloudscape-design/components/link";
import SpaceBetween from "@cloudscape-design/components/space-between";
import type { TableProps } from "@cloudscape-design/components/table";
import Table from "@cloudscape-design/components/table";
import TextContent from "@cloudscape-design/components/text-content";
import { useMemo, useState } from "react";
import Breadcrumbs from "../../components/breadcrumbs";
import Navigation from "../../components/navigation";
import { useTranslation } from "../../hooks/useTranslation";
import Shell from "../../layouts/shell";
import {
	applyLocale,
	initializeLocale,
	type Locale,
	setStoredLocale,
} from "../../utils/locale";
import {
	applyTheme,
	initializeTheme,
	setStoredTheme,
	type Theme,
} from "../../utils/theme";
import { eveningAgenda, eveningAgendaEarlyStart, sessions } from "./data";
import "./styles.css";

// generate an .ics file content for a session
function generateIcsFile(session: {
	date: string;
	title: string;
	hours: number;
	startTime: string;
	summary: string;
	workshopUrl: string;
}): string {
	// parse date and time in America/Denver timezone
	const [year, month, day] = session.date.split("-").map(Number);
	const [hourStr, minuteStr] = session.startTime.split(":").map(Number);

	// convert to UTC (MST is UTC-7, MDT is UTC-6; 2027-02-16 is during MDT)
	// For 2027, DST starts March 14, so January/February are MST (UTC-7)
	const startUtc = new Date(
		Date.UTC(year, month - 1, day, hourStr, minuteStr) - 7 * 60 * 60 * 1000,
	);
	const endUtc = new Date(startUtc.getTime() + session.hours * 60 * 60 * 1000);

	// format as ics datetime (YYYYMMDDTHHmmssZ)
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
		`UID:${session.date}-${session.title.replace(/\s+/g, "-").toLowerCase()}@clouddelnorte.org`,
		`DTSTAMP:${fmt(new Date())}`,
		`DTSTART:${fmt(startUtc)}`,
		`DTEND:${fmt(endUtc)}`,
		`SUMMARY:${session.title}`,
		`DESCRIPTION:${session.summary}\\n\\nWorkshop URL: ${session.workshopUrl}`,
		`LOCATION:Virtual (America/Denver timezone)`,
		"END:VEVENT",
		"END:VCALENDAR",
	].join("\r\n");
}

function generateIcsBlob(session: {
	date: string;
	title: string;
	hours: number;
	startTime: string;
	summary: string;
	workshopUrl: string;
}): Blob {
	const icsContent = generateIcsFile(session);
	return new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
}

function AppContent() {
	const { t } = useTranslation();

	const tableItems = useMemo(() => {
		return sessions.map((session) => {
			const isFourHourSession = session.hours === 4;
			return {
				...session,
				formattedDate: new Date(session.date).toLocaleDateString("en-US", {
					weekday: "long",
					year: "numeric",
					month: "long",
					day: "numeric",
				}),
				durationLabel: `${session.hours} hour${session.hours > 1 ? "s" : ""}`,
				startTimeLabel: session.startTime,
				hasEarlyStart: isFourHourSession,
				icsBlob: generateIcsBlob(session),
			};
		});
	}, []);

	const columnDefinitions: TableProps<
		(typeof tableItems)[0]
	>["columnDefinitions"] = useMemo(
		() => [
			{
				id: "date",
				header: "Date",
				cell: (item) => (
					<SpaceBetween size="xs">
						<div>{item.formattedDate}</div>
						<div className="cdn-workshops-time-label">
							Start: {item.startTimeLabel} MT
							{item.hasEarlyStart && (
								<span className="cdn-workshops-early-badge">early start</span>
							)}
						</div>
					</SpaceBetween>
				),
			},
			{
				id: "title",
				header: "Workshop",
				cell: (item) => <strong>{item.title}</strong>,
			},
			{
				id: "duration",
				header: "Duration",
				cell: (item) => (
					<Box color="text-status-info">{item.durationLabel}</Box>
				),
			},
			{
				id: "actions",
				header: "Actions",
				cell: (item) => (
					<SpaceBetween size="xs" direction="horizontal">
						<Link href={item.workshopUrl} external variant="primary">
							Workshop
						</Link>
						<a
							href={URL.createObjectURL(item.icsBlob)}
							download={`workshop-${item.date}.ics`}
							className="cdn-workshops-ics-link"
						>
							Add to calendar
						</a>
					</SpaceBetween>
				),
			},
		],
		[],
	);

	return (
		<ContentLayout
			header={
				<Header
					variant="h1"
					description="Solutions Architect Professional workshop series"
				>
					{t("workshops.pageTitle")}
				</Header>
			}
		>
			<SpaceBetween size="l">
				<Container
					header={
						<Header variant="h2" description="Tuesday evenings, America/Denver">
							Series Overview
						</Header>
					}
				>
					<SpaceBetween size="s">
						<TextContent>
							<p>
								Join our Solutions Architect Professional workshop series, held
								every Tuesday evening in America/Denver timezone. These hands-on
								sessions focus on AWS professional-level services and solutions.
							</p>
							<p>
								<span className="cdn-workshops-language-note">
									Language note: The series is conducted in English. All
									materials, code samples, and presentations are in English.
								</span>
							</p>
						</TextContent>

						<ColumnLayout columns={2} variant="text-grid">
							<div>
								<Box variant="awsui-key-label">When</Box>
								<SpaceBetween size="xs">
									<div>Tuesdays, 6:30-8:30 PM Mountain Time</div>
									<div>
										4-hour sessions start at 5:30 PM (see individual sessions)
									</div>
								</SpaceBetween>
							</div>
							<div>
								<Box variant="awsui-key-label">Format</Box>
								<SpaceBetween size="xs">
									<div>Virtual (online)</div>
									<div>English language</div>
								</SpaceBetween>
							</div>
						</ColumnLayout>

						<Container header={<Header variant="h3">Evening Agenda</Header>}>
							<SpaceBetween size="s">
								<TextContent>
									<p>
										Standard evening structure (6:30-8:30 for 3-hour sessions):
									</p>
								</TextContent>
								<div className="cdn-workshops-agenda-grid">
									{eveningAgenda.map((item) => (
										<div key={item.time} className="cdn-workshops-agenda-item">
											<span className="cdn-workshops-agenda-time">
												{item.time}
											</span>
											<span>{item.description}</span>
										</div>
									))}
								</div>
								<TextContent>
									<p>
										For 4-hour sessions (starting at 5:30 PM), the same agenda
										applies shifted earlier:
									</p>
								</TextContent>
								<div className="cdn-workshops-agenda-grid">
									{eveningAgendaEarlyStart.map((item) => (
										<div key={item.time} className="cdn-workshops-agenda-item">
											<span className="cdn-workshops-agenda-time">
												{item.time}
											</span>
											<span>{item.description}</span>
										</div>
									))}
								</div>
							</SpaceBetween>
						</Container>
					</SpaceBetween>
				</Container>

				<Container
					header={
						<Header
							variant="h2"
							description={`${sessions.length} scheduled sessions`}
						>
							Sessions
						</Header>
					}
				>
					<Table
						items={tableItems}
						columnDefinitions={columnDefinitions}
						empty={
							<Box textAlign="center" color="inherit">
								<SpaceBetween size="xs">
									<div />
									<Box variant="strong" textAlign="center">
										No sessions scheduled
									</Box>
									<TextContent>
										<p>Check back later for new workshop dates.</p>
									</TextContent>
								</SpaceBetween>
							</Box>
						}
						variant="full-page"
					/>
				</Container>
			</SpaceBetween>
		</ContentLayout>
	);
}

function BreadcrumbsContent() {
	const { t } = useTranslation();
	return (
		<Breadcrumbs
			active={{
				text: t("workshops.breadcrumb"),
				href: "/workshops/index.html",
			}}
		/>
	);
}

export default function App() {
	const [theme, setTheme] = useState<Theme>(() => initializeTheme());
	const [locale, setLocale] = useState<Locale>(() => initializeLocale());

	const handleThemeChange = (newTheme: Theme) => {
		setTheme(newTheme);
		applyTheme(newTheme);
		setStoredTheme(newTheme);
	};

	const handleLocaleChange = (newLocale: Locale) => {
		setLocale(newLocale);
		applyLocale(newLocale);
		setStoredLocale(newLocale);
	};

	return (
		<Shell
			theme={theme}
			onThemeChange={handleThemeChange}
			locale={locale}
			onLocaleChange={handleLocaleChange}
			breadcrumbs={<BreadcrumbsContent />}
			navigation={<Navigation />}
		>
			<AppContent />
		</Shell>
	);
}
