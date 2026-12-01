// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthContext, type AuthState } from "../../../../contexts/auth-context";
import { LocaleProvider } from "../../../../contexts/locale-context";
import { nextSession, sessions } from "../../../workshops/data";
import FeaturedEvent from "../featured-event";

const signedOut: AuthState = {
	isAuthenticated: false,
	idToken: null,
	sub: null,
	email: null,
	name: null,
	groups: [],
	isModerator: false,
	signOut: () => {},
};

function renderWithLocale(locale: "us" | "mx", auth: AuthState = signedOut) {
	return render(
		<LocaleProvider locale={locale}>
			<AuthContext.Provider value={auth}>
				<FeaturedEvent />
			</AuthContext.Provider>
		</LocaleProvider>,
	);
}

describe("nextSession", () => {
	it("is Step Functions before the series starts", () => {
		expect(nextSession(new Date("2026-11-30T12:00:00Z")).id).toBe(
			"stepFunctions",
		);
	});

	it("stays on a session until it ends, then rolls to the next", () => {
		// Jan 12 6:30-9:30 PM MST is 01:30-04:30 UTC on Jan 13
		expect(nextSession(new Date("2027-01-13T04:00:00Z")).id).toBe(
			"stepFunctions",
		);
		expect(nextSession(new Date("2027-01-13T04:31:00Z")).id).toBe("redshift");
	});

	it("keeps the last session once the series is over", () => {
		expect(nextSession(new Date("2027-03-01T00:00:00Z")).id).toBe("bedrock");
	});
});

describe("FeaturedEvent, SA Pro series", () => {
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ["Date"] });
		vi.setSystemTime(new Date("2026-11-30T12:00:00Z"));
	});
	afterEach(() => {
		vi.useRealTimers();
	});

	it("shows the Meetup event title linking to the Meetup event", () => {
		renderWithLocale("us");
		const t = screen.getByText(
			"Step by Step: Hands-On Building Software on AWS",
		);
		expect(t.closest("a")).toHaveAttribute(
			"href",
			"https://www.meetup.com/clouddelnorte/events/317652381/",
		);
	});

	it("has an RSVP on Meetup button for the session", () => {
		renderWithLocale("us");
		expect(
			screen.getByRole("link", { name: /RSVP on Meetup/i }),
		).toHaveAttribute(
			"href",
			"https://www.meetup.com/clouddelnorte/events/317652381/",
		);
	});

	it("still links the Builder Center workshop", () => {
		renderWithLocale("us");
		expect(
			screen.getByRole("link", { name: /Builder Center workshop/i }),
		).toHaveAttribute("href", sessions[0].workshopUrl);
	});

	it("renders the date in en-US and es-MX", () => {
		const { unmount } = renderWithLocale("us");
		expect(screen.getByText(/January 12, 2027/)).toBeInTheDocument();
		unmount();
		renderWithLocale("mx");
		expect(screen.getAllByText(/enero/i).length).toBeGreaterThan(0);
	});

	it("join goes to the meet.clouddelnorte.org vanity path for everyone", () => {
		renderWithLocale("us", signedOut);
		const btn = screen.getByRole("link", { name: /Join the meeting/i });
		expect(btn).toHaveAttribute(
			"href",
			"https://meet.clouddelnorte.org/sa-pro-step-functions-2027-01-12",
		);
	});

	it("links to all sessions on /meetings", () => {
		renderWithLocale("us");
		expect(screen.getByRole("link", { name: /All sessions/i })).toHaveAttribute(
			"href",
			"/meetings/",
		);
	});

	it("says the sessions are offered in English", () => {
		renderWithLocale("us");
		expect(
			screen.getByText("These sessions are offered in English."),
		).toBeInTheDocument();
	});

	it("says the same in es-MX", () => {
		renderWithLocale("mx");
		expect(
			screen.getByText("Estas sesiones se imparten en inglés."),
		).toBeInTheDocument();
	});

	it("uses the session hero image", () => {
		const { container } = renderWithLocale("us");
		const img = container.querySelector(
			".feed-featured-event__image--light",
		) as HTMLImageElement | null;
		expect(img?.getAttribute("src")).toBe(
			"/images/workshops/cloud-del-norte-sa-pro-step-functions-2027-01-12.webp",
		);
	});

	it("rolls to Redshift after Step Functions ends", () => {
		vi.setSystemTime(new Date("2027-01-13T05:00:00Z"));
		renderWithLocale("us");
		expect(
			screen.getByText(
				"Data Warehousing Workshop: Amazon Redshift Build & Query",
			),
		).toBeInTheDocument();
	});

	it("renders the es-MX header (Próxima meetup)", () => {
		renderWithLocale("mx");
		expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
			/Próxima meetup/i,
		);
	});

	it("adds is-loaded on image load (wave 37b fade-in contract)", () => {
		const { container } = renderWithLocale("us");
		const light = container.querySelector(
			".feed-featured-event__image--light",
		) as HTMLImageElement | null;
		expect(light).not.toBeNull();
		if (!light) return;
		fireEvent.load(light);
		expect(light.classList.contains("is-loaded")).toBe(true);
	});

	it("keeps the dark variant when only the light image errors", () => {
		const { container } = renderWithLocale("us");
		const light = container.querySelector(
			".feed-featured-event__image--light",
		) as HTMLImageElement | null;
		if (!light) throw new Error("no light image");
		fireEvent.error(light);
		expect(
			container.querySelector(".feed-featured-event__image--dark"),
		).not.toBeNull();
	});
});
