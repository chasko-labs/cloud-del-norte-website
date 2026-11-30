// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";
import { sessions } from "../data";

const ROOT = resolve(__dirname, "../../../..");
const source = readFileSync(
	resolve(ROOT, "infra/cloudfront-functions/sep292026-redirect.js"),
	"utf8",
);
const handler = new Function(`${source}; return handler;`)() as (e: {
	request: { uri: string };
}) => { headers: { location: { value: string } } };

const go = (uri: string) =>
	handler({ request: { uri } }).headers.location.value;

describe("meet.clouddelnorte.org vanity redirects", () => {
	test.each(sessions)("/$joinSlug forwards to the session Meet room", (s) => {
		expect(go(`/${s.joinSlug}`)).toBe(s.meetUrl);
		expect(go(`/${s.joinSlug}/`)).toBe(s.meetUrl);
	});

	test("uses only cloudfront-js-2.0 safe builtins (Object.hasOwn returned 503 at the edge)", () => {
		expect(source).not.toMatch(/Object\.hasOwn\b/);
	});

	test("unknown paths still go to the meetings portal", () => {
		expect(go("/")).toBe("https://clouddelnorte.org/meetings/");
		expect(go("/constructor")).toBe("https://clouddelnorte.org/meetings/");
	});
});
