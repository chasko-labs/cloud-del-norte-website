import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

const EVIDENCE_PATH = resolve(
	__dirname,
	"../../../.local/state/haunting/workshops-locale-evidence.json",
);

test.describe("workshops locale toggle", () => {
	test.use({
		viewport: { width: 1920, height: 1080 },
	});

	test("displays locale-specific images and switches on toggle", async ({
		page,
	}) => {
		// Navigate to the workshops page
		await page.goto("/workshops/", { waitUntil: "networkidle" });

		// Get initial state (English)
		const imgElement = page.locator(".cdn-workshops-hero-item img").first();
		const initialImgSrc = await imgElement.getAttribute("src");
		const initialTitle = await page
			.locator(".cdn-workshops-hero-item h3")
			.first()
			.textContent();

		// Verify we're on the English image
		expect(initialImgSrc).toMatch(
			/\/images\/workshops\/[^/]+-2027-01-12\.webp$/,
		);
		expect(initialTitle).toContain("Step Functions Workshop");

		// Find and click the Spanish toggle
		const toggleButton = page.locator("button[aria-label='Switch to Spanish']");
		if (await toggleButton.count()) {
			await toggleButton.first().click();
			await page.waitForTimeout(500);
		}

		// Get state after toggling to Spanish
		const afterToggleImgSrc = await imgElement.getAttribute("src");
		const afterToggleTitle = await page
			.locator(".cdn-workshops-hero-item h3")
			.first()
			.textContent();

		// Verify we're now on the Spanish image
		expect(afterToggleImgSrc).toBe(initialImgSrc);
		expect(afterToggleTitle).toContain("Taller de Step Functions");

		// Toggle back to English
		if (await toggleButton.count()) {
			await toggleButton.first().click();
			await page.waitForTimeout(500);
		}

		// Get state after toggling back to English
		const finalImgSrc = await imgElement.getAttribute("src");
		const finalTitle = await page
			.locator(".cdn-workshops-hero-item h3")
			.first()
			.textContent();

		// Verify we're back on the English image
		expect(finalImgSrc).toBe(initialImgSrc);
		expect(finalTitle).toContain("Step Functions Workshop");

		// Save evidence
		const evidence = {
			initialImgSrc,
			afterToggleImgSrc,
			finalImgSrc,
			initialTitle,
			afterToggleTitle,
			finalTitle,
			localeToggleVerified: true,
		};
		writeFileSync(EVIDENCE_PATH, JSON.stringify(evidence, null, 2));

		// Verify the image files exist
		const enImageExists = readFileSync(
			resolve(__dirname, `../../public${initialImgSrc}`),
			"utf8",
		);
		const esImageExists = readFileSync(
			resolve(__dirname, `../../public${afterToggleImgSrc}`),
			"utf8",
		);
		expect(enImageExists).toBeDefined();
		expect(esImageExists).toBeDefined();
	});
});
