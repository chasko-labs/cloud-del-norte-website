// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import SpaceBetween from "@cloudscape-design/components/space-between";
import { useEffect, useState } from "react";
import { useTranslation } from "../../hooks/useTranslation";
import {
	nextSession,
	sessionStart,
	shortNames,
	vanityJoinUrl,
} from "../../pages/workshops/data";

// Next SA Pro session, same source as the home page card
// (src/pages/workshops/data.ts). Rolls to the next session after each one
// ends. Reuses .cdn-card--cta for the purple primary button treatment.
export default function JoinWorkshopCta() {
	const { t, locale } = useTranslation();
	const [session, setSession] = useState(() => nextSession());

	useEffect(() => {
		const id = setInterval(() => setSession(nextSession()), 60_000);
		return () => clearInterval(id);
	}, []);

	const when = new Intl.DateTimeFormat(locale === "mx" ? "es-MX" : "en-US", {
		weekday: "long",
		month: "long",
		day: "numeric",
		year: "numeric",
		hour: "numeric",
		minute: "2-digit",
		timeZoneName: "short",
		timeZone: "America/Denver",
	}).format(sessionStart(session));
	const joinUrl = vanityJoinUrl(session);

	return (
		<div className="cdn-card cdn-card--cta">
			<Container
				header={
					<Header
						variant="h2"
						actions={
							<Button
								variant="primary"
								href={joinUrl}
								target="_blank"
								iconName="external"
							>
								{t("homePage.joinWorkshopCta.cta")}
							</Button>
						}
					>
						{t("homePage.joinWorkshopCta.header")}
					</Header>
				}
			>
				<SpaceBetween size="s">
					<Box variant="h3">{session.meetupTitle}</Box>
					<Box color="text-body-secondary">
						{shortNames[session.id]}: {session.title} · {when} ·{" "}
						{t("homePage.joinWorkshopCta.when")}
					</Box>
					<SpaceBetween direction="horizontal" size="xs">
						<Button
							href={session.meetupUrl}
							target="_blank"
							iconName="external"
						>
							{t("homePage.joinWorkshopCta.rsvp")}
						</Button>
						<Button
							href={session.workshopUrl}
							target="_blank"
							iconName="external"
						>
							{t("homePage.joinWorkshopCta.register")}
						</Button>
					</SpaceBetween>
				</SpaceBetween>
			</Container>
		</div>
	);
}
