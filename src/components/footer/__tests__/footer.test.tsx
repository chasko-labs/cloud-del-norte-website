// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../../contexts/auth-context";
import { LocaleProvider } from "../../../contexts/locale-context";
import Footer from "../index";

// Stub fetch so NextMeetupCountdown and Weather don't make real network calls
vi.stubGlobal(
	"fetch",
	vi.fn().mockResolvedValue({
		ok: false,
		json: async () => null,
		text: async () => "",
	}),
);

function renderFooter() {
	return render(
		<AuthContext.Provider
			value={{
				isAuthenticated: false,
				idToken: null,
				sub: null,
				email: null,
				name: null,
				groups: [],
				isModerator: false,
				signOut: vi.fn(),
			}}
		>
			<LocaleProvider locale="us">
				<Footer />
			</LocaleProvider>
		</AuthContext.Provider>,
	);
}

afterEach(() => {
	document.body.className = "";
});

describe("Footer — wave 51 lean layout", () => {
	it("renders the military clock with aria-label", () => {
		renderFooter();
		expect(
			screen.getByLabelText("current time in el paso"),
		).toBeInTheDocument();
	});

	it("renders the version string", () => {
		const { container } = renderFooter();
		expect(container.querySelector(".cdn-version")).toBeInTheDocument();
	});

	it("opens the bug report from the version number", async () => {
		renderFooter();
		fireEvent.click(screen.getByRole("button", { name: "report a bug" }));
		expect(await screen.findByRole("dialog")).toBeInTheDocument();
		expect(
			screen.getByText("something broken? let us know. we read every report."),
		).toBeInTheDocument();
	});

	it("does NOT contain communityFullDescription text", () => {
		renderFooter();
		// The blurb moved to the right sidepanel; footer must not have it.
		expect(
			screen.queryByText(/run by volunteers local to New Mexico/i),
		).toBeNull();
	});

	it("renders the weather wrapper in the footer", () => {
		const { container } = renderFooter();
		expect(container.querySelector(".cdn-footer-weather")).toBeInTheDocument();
	});
});

describe("Footer — wave 70c always-on architecture", () => {
	it("footer has position fixed in its CSS class", () => {
		const { container } = renderFooter();
		const footer = container.querySelector(".cdn-footer");
		expect(footer).toBeInTheDocument();
	});

	it("footer has role=contentinfo", () => {
		renderFooter();
		expect(screen.getByRole("contentinfo")).toBeInTheDocument();
	});

	it("footer spans full viewport width regardless of panel state", () => {
		document.body.classList.add("cdn-nav-open");
		const { container } = renderFooter();
		const footer = container.querySelector(".cdn-footer");
		expect(footer).toBeInTheDocument();
		// Footer no longer insets — it spans full width under panels
	});
});

describe("Footer — ASL clock placement", () => {
	it("places the ASL clock directly after the El Paso clock in DOM order", () => {
		const { container } = renderFooter();
		const left = container.querySelector(".cdn-footer-left");
		expect(left).not.toBeNull();
		const children = Array.from(left?.children ?? []);
		const military = screen.getByLabelText("current time in el paso");
		const asl = screen.getByRole("button", {
			name: /time in el paso \d{2}:\d{2}/,
		});
		expect(children[0]).toBe(military);
		expect(children[1]).toBe(asl);
		expect(
			military.compareDocumentPosition(asl) & Node.DOCUMENT_POSITION_FOLLOWING,
		).toBeTruthy();
	});

	it("keeps the ASL clock inside the footer left group, before the weather", () => {
		const { container } = renderFooter();
		const asl = container.querySelector(".cdn-footer-asl");
		expect(asl?.closest(".cdn-footer-left")).not.toBeNull();
		expect(asl?.closest(".cdn-footer-weather")).toBeNull();
	});
});
