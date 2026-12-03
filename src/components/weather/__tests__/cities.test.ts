// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { describe, expect, it } from "vitest";
import { CITIES } from "../cities";

describe("weather city labels", () => {
	it("names the el paso entry El Paso Del Norte", () => {
		expect(CITIES.find((city) => city.key === "el_paso")?.label).toBe(
			"El Paso Del Norte",
		);
	});
});
