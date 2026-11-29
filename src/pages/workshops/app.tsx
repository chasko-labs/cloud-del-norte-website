// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import Box from "@cloudscape-design/components/box";
import ColumnLayout from "@cloudscape-design/components/column-layout";
import Container from "@cloudscape-design/components/container";
import ContentLayout from "@cloudscape-design/components/content-layout";
import ExpandableSection from "@cloudscape-design/components/expandable-section";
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
import { agendas } from "./agendas";
import { sessions } from "./data";
import { generateIcsBlob } from "./ics";
import "./styles.css";

function AppContent({ locale }: { locale: Locale }) {
	const { t } = useTranslation();
	const dateLocale = locale === "mx" ? "es-MX" : "en-US";

	const tableItems = useMemo(() => {
		return sessions.map((session) => ({
			...session,
			formattedDate: new Date(`${session.date}T12:00:00`).toLocaleDateString(
				dateLocale,
				{
					weekday: "long",
					year: "numeric",
					month: "long",
					day: "numeric",
				},
			),
			durationLabel: t(`workshops.duration${session.hours}`),
			hasEarlyStart: session.hours === 4,
			icsBlob: generateIcsBlob(session),
			// Use locale-specific agenda: 'mx' -> es, else -> en
			agenda:
				agendas[locale === "mx" ? "es" : "en"][session.id] || session.agenda,
		}));
	}, [dateLocale, locale, t]);

	const columnDefinitions: TableProps<
		(typeof tableItems)[0]
	>["columnDefinitions"] = useMemo(
		() => [
			{
				id: "date",
				header: t("workshops.date"),
				cell: (item) => (
					<SpaceBetween size="xs">
						<div>{item.formattedDate}</div>
						<div className="cdn-workshops-time-label">
							{t("workshops.start")}: {item.startTime} MT
							{item.hasEarlyStart && (
								<span className="cdn-workshops-early-badge">
									{t("workshops.earlyBadge")}
								</span>
							)}
						</div>
					</SpaceBetween>
				),
			},
			{
				id: "title",
				header: t("workshops.workshop"),
				cell: (item) => (
					<SpaceBetween size="xs">
						<strong>{item.title}</strong>
						<span>{t(`workshops.sessions.${item.id}.summary`)}</span>
						{item.hasNote && (
							<span className="cdn-workshops-time-label">
								{t(`workshops.sessions.${item.id}.note`)}
							</span>
						)}
					</SpaceBetween>
				),
			},
			{
				id: "duration",
				header: t("workshops.duration"),
				cell: (item) => (
					<Box color="text-status-info">{item.durationLabel}</Box>
				),
			},
			{
				id: "actions",
				header: t("workshops.actions"),
				cell: (item) => (
					<SpaceBetween size="xs" direction="horizontal">
						<Link href={`/join/${item.joinSlug}/`} variant="primary">
							{t("workshops.joinLink")}
						</Link>
						<Link href={item.workshopUrl} external>
							{t("workshops.workshopLink")}
						</Link>
						<a
							href={URL.createObjectURL(item.icsBlob)}
							download={`workshop-${item.date}.ics`}
							className="cdn-workshops-ics-link"
						>
							{t("workshops.addCalendar")}
						</a>
					</SpaceBetween>
				),
			},
		],
		[t],
	);

	return (
		<ContentLayout
			header={
				<Header variant="h1" description={t("workshops.seriesOverview")}>
					{t("workshops.pageTitle")}
				</Header>
			}
		>
			<SpaceBetween size="l">
				<Container
					header={
						<Header
							variant="h2"
							description={t("workshops.sessionsDescription")}
						>
							{t("workshops.sessionsHeader")}
						</Header>
					}
				>
					<SpaceBetween size="l">
						<TextContent>
							<p>{t("workshops.intro")}</p>
							<p>
								<span className="cdn-workshops-language-note">
									{t("workshops.languageNote")}
								</span>
							</p>
						</TextContent>

						<ColumnLayout columns={2} variant="text-grid">
							<div>
								<Box variant="awsui-key-label">{t("workshops.when")}</Box>
								<div>{t("workshops.whenValue")}</div>
							</div>
							<div>
								<Box variant="awsui-key-label">{t("workshops.format")}</Box>
								<SpaceBetween size="xs">
									<div>{t("workshops.virtual")}</div>
									<div>{t("workshops.english")}</div>
								</SpaceBetween>
							</div>
						</ColumnLayout>

						<div className="cdn-workshops-hero-image">
							{sessions.map((session) => {
								const imgSrc = `/images/workshops/cloud-del-norte-${session.joinSlug}.webp`;
								return (
									<div key={session.id} className="cdn-workshops-hero-item">
										{session.heroImage && (
											<img
												src={imgSrc}
												alt={t(`workshops.sessions.${session.id}.summary`)}
											/>
										)}
										<h3>{t(`workshops.sessions.${session.id}.title`)}</h3>
										<p>
											{new Date(`${session.date}T12:00:00`).toLocaleDateString(
												dateLocale,
												{ dateStyle: "long" },
											)}
										</p>
										<p>{t(`workshops.sessions.${session.id}.summary`)}</p>
									</div>
								);
							})}
						</div>

						<Table
							items={tableItems}
							columnDefinitions={columnDefinitions}
							empty={
								<Box textAlign="center" color="inherit">
									<SpaceBetween size="xs">
										<div />
										<Box variant="strong" textAlign="center">
											{t("workshops.emptyHeader")}
										</Box>
										<TextContent>
											<p>{t("workshops.emptyBody")}</p>
										</TextContent>
									</SpaceBetween>
								</Box>
							}
							variant="embedded"
						/>
					</SpaceBetween>
				</Container>

				<Container
					header={
						<Header variant="h2" description={t("workshops.agendaNote")}>
							{t("workshops.agendaToggle")}
						</Header>
					}
				>
					<SpaceBetween size="s">
						{sessions.map((session) => (
							<ExpandableSection
								key={session.id}
								variant="container"
								headerText={`${session.title} (${session.date})`}
							>
								<ul className="cdn-workshops-agenda-list">
									{session.agenda.map((section) => (
										<li key={section.section}>
											{section.section}
											{section.items.length > 0 && (
												<ul>
													{section.items.map((item) => (
														<li key={item}>{item}</li>
													))}
												</ul>
											)}
										</li>
									))}
								</ul>
							</ExpandableSection>
						))}
					</SpaceBetween>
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
			<AppContent locale={locale} />
		</Shell>
	);
}
