// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";
import { sessions } from "../data";

const HERO_DIR = resolve(__dirname, "../../../../public/images/workshops");
const heroPath = (joinSlug: string) =>
	resolve(HERO_DIR, `cloud-del-norte-${joinSlug}.webp`);

describe("workshops hero images", () => {
	test("every session marked with a hero has its file on disk", () => {
		const marked = sessions.filter((s) => s.heroImage);
		expect(marked.length).toBeGreaterThan(0);
		for (const s of marked) {
			expect(existsSync(heroPath(s.joinSlug)), s.joinSlug).toBe(true);
		}
	});

	test("amazon connect (2027-01-26) has no hero and no file", () => {
		const connect = sessions.find((s) => s.date === "2027-01-26");
		expect(connect).toBeDefined();
		expect(connect?.heroImage).toBe(false);
		expect(existsSync(heroPath(connect?.joinSlug ?? ""))).toBe(false);
	});
});
