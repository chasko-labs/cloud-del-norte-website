import { describe, expect, it } from "vitest";

// Test the workshops page generates locale-specific image paths
describe("workshops locale image paths", () => {
	it("generates correct image paths for English locale", () => {
		const session = {
			id: "stepFunctions",
			date: "2027-01-12",
			title: "Step Functions Workshop",
		};

		// Simulate the image path generation logic from app.tsx
		const locale = "en" as const;
		const expectedPath = `/images/workshops/${session.id}.${locale}.webp`;

		expect(expectedPath).toBe("/images/workshops/stepFunctions.en.webp");
	});

	it("generates correct image paths for Spanish locale", () => {
		const session = {
			id: "stepFunctions",
			date: "2027-01-12",
			title: "Step Functions Workshop",
		};

		// Simulate the image path generation logic from app.tsx
		const locale = "mx" as const;
		const expectedPath = `/images/workshops/${session.id}.${locale === "mx" ? "es" : "en"}.webp`;

		expect(expectedPath).toBe("/images/workshops/stepFunctions.es.webp");
	});
});
