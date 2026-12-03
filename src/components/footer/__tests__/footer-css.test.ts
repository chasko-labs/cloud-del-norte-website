// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// vitest runs from the repo root, so resolve the stylesheet from there.
const css = readFileSync(
	resolve(process.cwd(), "src/components/footer/styles.css"),
	"utf8",
);

// Text contracts for the footer stylesheet. jsdom does not lay out CSS, so
// these checks read the rules directly. Visual layout at 375, 768, and 1024 px
// is not covered here.

/** Body of the first rule whose selector starts at a line start. Rules close with a line-start brace. */
function block(source: string, selector: string): string {
	const start = source.indexOf(`${selector} {`);
	if (start === -1) return "";
	const end = source.indexOf("\n}", start);
	return source.slice(start, end + 2);
}

/** All @media blocks for a query, joined. Nested braces are counted. */
function mediaBlock(source: string, query: string): string {
	const marker = `@media ${query} {`;
	const out: string[] = [];
	let from = 0;
	for (;;) {
		const start = source.indexOf(marker, from);
		if (start === -1) break;
		let depth = 0;
		let end = start;
		for (let i = start; i < source.length; i++) {
			if (source[i] === "{") depth++;
			if (source[i] === "}") {
				depth--;
				if (depth === 0) {
					end = i + 1;
					break;
				}
			}
		}
		out.push(source.slice(start, end));
		from = end;
	}
	return out.join("\n");
}

describe("footer stylesheet contracts", () => {
	it("keeps the fixed dock with will-change and translateZ(0)", () => {
		const dock = block(css, ".cdn-footer");
		expect(dock).toContain("position: fixed");
		expect(dock).toContain("will-change: transform");
		expect(dock).toContain("transform: translateZ(0)");
	});

	it("uses a more opaque light surface with lower blur and saturation", () => {
		const dock = block(css, ".cdn-footer");
		expect(dock).toContain("rgba(237, 229, 212, 0.94)");
		expect(dock).toContain("blur(2px) saturate(1.05)");
	});

	it("keeps the dark mode surface", () => {
		expect(css).toContain(".awsui-dark-mode .cdn-footer {");
	});

	it("sets countdown text to at least 14px", () => {
		const countdown = block(css, ".cdn-footer-countdown");
		expect(countdown).toContain("font-size: 0.875rem");
	});

	it("sets the version string to 12px", () => {
		expect(block(css, ".cdn-version")).toContain("font-size: 12px");
	});

	it("has a visible focus style on the countdown link and ASL button", () => {
		expect(block(css, ".cdn-footer-countdown:focus-visible")).toContain(
			"outline: 2px solid",
		);
		expect(block(css, ".cdn-footer-asl:focus-visible")).toContain(
			"outline: 2px solid",
		);
	});

	it("gives the ASL button and countdown a 44px touch target", () => {
		expect(block(css, ".cdn-footer-asl")).toContain("min-height: 44px");
		expect(block(css, ".cdn-footer-countdown")).toContain("min-height: 44px");
	});

	it("reveal swaps the handshape pill for plain HH:MM", () => {
		expect(css).toContain(".cdn-footer-asl[data-reveal] .cdn-footer-asl-pill");
		expect(block(css, ".cdn-footer-asl-plain")).toContain("display: none");
	});

	it("reserves a compact spacer on mobile and a taller one on very narrow screens", () => {
		expect(block(css, ".cdn-footer-spacer")).toContain("height: 72px");
		const mobile = mediaBlock(css, "(max-width: 480px)");
		expect(mobile).toContain(".cdn-footer-spacer");
		expect(mobile).toContain("height: 156px");
		const narrow = mediaBlock(css, "(max-width: 359px)");
		expect(narrow).toContain(".cdn-footer-spacer");
		expect(narrow).toContain("height: 200px");
	});

	it("shrinks the ASL handshape images to 22px on mobile", () => {
		const mobile = mediaBlock(css, "(max-width: 480px)");
		expect(mobile).toContain(".cdn-footer-asl-hand");
		expect(mobile).toContain("width: 22px");
		expect(mobile).toContain("height: 22px");
		expect(block(css, ".cdn-footer-asl-hand")).toContain("width: 30px");
	});

	it("keeps the 44px ASL button target on mobile after shrinking the hands", () => {
		expect(block(css, ".cdn-footer-asl")).toContain("min-height: 44px");
		expect(block(css, ".cdn-footer-asl")).toContain("min-width: 44px");
	});

	it("stacks the mobile footer in a single-column grid that wraps the left group", () => {
		const mobile = mediaBlock(css, "(max-width: 480px)");
		expect(mobile).toContain("grid-template-columns: minmax(0, 1fr)");
		expect(mobile).toContain('"left"');
		expect(mobile).toContain('"weather"');
		expect(mobile).toContain('"version"');
		expect(block(css, ".cdn-footer-left")).toContain("flex-wrap: wrap");
		expect(block(css, ".cdn-footer-left")).toContain("min-width: 0");
	});

	it("does not hide the left group with display: contents on mobile", () => {
		expect(css).not.toContain("display: contents");
	});

	it("keeps the tablet and wide grids free of fixed pixel column widths", () => {
		const tablet = mediaBlock(css, "(min-width: 601px) and (max-width: 900px)");
		expect(tablet).toContain("minmax(0, auto) minmax(0, 1fr) auto");
		expect(tablet).not.toMatch(/grid-template-columns:\s*\d+px/);
	});

	it("uses a light ASL pill with darkened hands in light mode", () => {
		expect(block(css, ".cdn-footer-asl-pill")).toContain(
			"rgba(250, 247, 240, 0.94)",
		);
		expect(block(css, ".cdn-footer-asl-hand")).toContain(
			"filter: brightness(0.55)",
		);
	});

	it("restores the dark ASL pill and unfiltered hands in dark mode", () => {
		expect(block(css, ".awsui-dark-mode .cdn-footer-asl-pill")).toContain(
			"#2b2d33",
		);
		expect(block(css, ".awsui-dark-mode .cdn-footer-asl-hand")).toContain(
			"filter: none",
		);
	});

	it("makes the version a touch-friendly bug-report button", () => {
		expect(block(css, "button.cdn-version")).toContain("min-height: 44px");
		expect(block(css, "button.cdn-version")).toContain("cursor: pointer");
		expect(block(css, "button.cdn-version")).toContain("pointer-events: auto");
	});
});
