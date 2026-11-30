// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import Link from "@cloudscape-design/components/link";
import {
	Component,
	type ErrorInfo,
	type ReactNode,
	type SyntheticEvent,
	useEffect,
	useState,
} from "react";
import { useTranslation } from "../../../hooks/useTranslation";
import {
	nextSession,
	sessionStart,
	sessions,
	shortNames,
	vanityJoinUrl,
	type WorkshopSession,
} from "../../workshops/data";

// The card follows the SA Pro workshop series: it always shows the next
// session that has not ended (src/pages/workshops/data.ts) and rolls over on
// its own after each Tuesday. Join goes through the meet.clouddelnorte.org
// vanity path, which the sep292026-redirect CloudFront Function forwards to
// the session's Google Meet room.
const ALL_SESSIONS_URL = "/meetings/";

interface CountdownValues {
	days: number;
	hours: number;
	minutes: number;
	passed: boolean;
}

function getCountdown(session: WorkshopSession): CountdownValues {
	const now = Date.now();
	const target = sessionStart(session).getTime();
	const diff = target - now;

	if (diff <= 0) {
		return { days: 0, hours: 0, minutes: 0, passed: true };
	}

	const days = Math.floor(diff / (1000 * 60 * 60 * 24));
	const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
	const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

	return { days, hours, minutes, passed: false };
}

function sessionIndex(session: WorkshopSession): number {
	return sessions.indexOf(session) + 1;
}

function markImageLoaded(event: SyntheticEvent<HTMLImageElement>): void {
	event.currentTarget.classList.add("is-loaded");
}

function FeaturedEventInner() {
	const { t, locale } = useTranslation();
	const [session, setSession] = useState<WorkshopSession>(() => nextSession());
	const [countdown, setCountdown] = useState<CountdownValues>(() =>
		getCountdown(session),
	);
	const [lightImageBroken, setLightImageBroken] = useState(false);
	const [darkImageBroken, setDarkImageBroken] = useState(false);

	useEffect(() => {
		const interval = setInterval(() => {
			const next = nextSession();
			setSession(next);
			setCountdown(getCountdown(next));
		}, 60_000);
		return () => clearInterval(interval);
	}, []);

	const langTag = locale === "mx" ? "es-MX" : "en-US";
	const formattedDate = new Intl.DateTimeFormat(langTag, {
		weekday: "long",
		year: "numeric",
		month: "long",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit",
		timeZoneName: "short",
		timeZone: "America/Denver",
	}).format(sessionStart(session));
	const index = sessionIndex(session);
	const image = `/images/workshops/cloud-del-norte-${session.joinSlug}.webp`;
	const joinUrl = vanityJoinUrl(session);
	const hoursLabel =
		session.hours === 1
			? t("feedPage.featuredEventHourLabel")
			: t("feedPage.featuredEventHoursLabel");

	return (
		<div className="feed-featured-event">
			<Container
				header={
					<Header variant="h2">{t("feedPage.featuredEventHeader")}</Header>
				}
			>
				<div className="feed-featured-event__layout">
					<Box
						fontWeight="bold"
						fontSize="heading-m"
						className="feed-featured-event__title"
					>
						<Link href={session.workshopUrl} external>
							{shortNames[session.id]}: {session.title}
						</Link>
					</Box>
					<div className="feed-featured-event__date">
						<span className="feed-featured-event__date-plate">
							{formattedDate}
						</span>
					</div>
					<div className="feed-featured-event__image-area">
						{!lightImageBroken && (
							<img
								src={image}
								alt={`${t("feedPage.featuredEventImageAlt")}: ${session.title}`}
								className="feed-featured-event__image feed-featured-event__image--light"
								width={676}
								height={380}
								loading="lazy"
								onLoad={markImageLoaded}
								onError={() => setLightImageBroken(true)}
							/>
						)}
						{!darkImageBroken && (
							<img
								src={image}
								alt={`${t("feedPage.featuredEventImageAlt")}: ${session.title}`}
								className="feed-featured-event__image feed-featured-event__image--dark"
								width={676}
								height={380}
								loading="lazy"
								onLoad={markImageLoaded}
								onError={() => setDarkImageBroken(true)}
							/>
						)}
					</div>
					<Box
						color="text-body-secondary"
						fontSize="body-s"
						className="feed-featured-event__in-person-pill"
					>
						{t("feedPage.featuredEventLocation")} · {session.hours} {hoursLabel}
					</Box>

					{!countdown.passed && (
						<div className="feed-featured-event__countdown">
							<Box color="text-body-secondary" fontSize="body-s">
								{t("feedPage.featuredEventCountdownLabel")}
							</Box>
							<Box fontWeight="bold" fontSize="heading-s">
								{countdown.days} {t("feedPage.featuredEventCountdownDays")} ·{" "}
								{countdown.hours} {t("feedPage.featuredEventCountdownHours")} ·{" "}
								{countdown.minutes}{" "}
								{t("feedPage.featuredEventCountdownMinutes")}
							</Box>
						</div>
					)}

					<Box
						color="inherit"
						fontSize="body-m"
						className="feed-featured-event__description"
					>
						{t("feedPage.featuredEventDescription")}{" "}
						{t("feedPage.featuredEventSeriesNote").replace(
							"{n}",
							String(index),
						)}
					</Box>
					<div className="cdn-brand-btn-stack">
						<Button
							variant="primary"
							href={joinUrl}
							target="_blank"
							rel="noopener noreferrer"
							iconName="external"
							iconAlign="right"
						>
							{t("feedPage.featuredEventJoinCta")}
						</Button>
						<Button
							variant="link"
							href={session.workshopUrl}
							target="_blank"
							rel="noopener noreferrer"
						>
							{t("feedPage.featuredEventRsvp")}
						</Button>
						<Button variant="link" href={ALL_SESSIONS_URL}>
							{t("feedPage.featuredEventAllSessions")}
						</Button>
					</div>
				</div>
			</Container>
		</div>
	);
}

/**
 * Error boundary scoped to the FeaturedEvent card.
 */
interface FeaturedEventErrorBoundaryState {
	hasError: boolean;
}

export class FeaturedEventErrorBoundary extends Component<
	{ children: ReactNode; fallbackHeader: string; fallbackMessage: string },
	FeaturedEventErrorBoundaryState
> {
	state: FeaturedEventErrorBoundaryState = { hasError: false };

	static getDerivedStateFromError(): FeaturedEventErrorBoundaryState {
		return { hasError: true };
	}

	componentDidCatch(error: Error, info: ErrorInfo): void {
		console.error("[FeaturedEvent] render failure", error, info);
	}

	render(): ReactNode {
		if (this.state.hasError) {
			return (
				<div className="feed-featured-event">
					<Container
						header={<Header variant="h2">{this.props.fallbackHeader}</Header>}
					>
						<Box color="text-body-secondary" fontSize="body-s">
							{this.props.fallbackMessage}
						</Box>
					</Container>
				</div>
			);
		}
		return this.props.children;
	}
}

export default function FeaturedEvent() {
	const { t } = useTranslation();
	return (
		<FeaturedEventErrorBoundary
			fallbackHeader={t("feedPage.featuredEventHeader")}
			fallbackMessage="Event details temporarily unavailable. Please refresh the page."
		>
			<FeaturedEventInner />
		</FeaturedEventErrorBoundary>
	);
}
