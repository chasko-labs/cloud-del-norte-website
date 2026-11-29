import { describe, expect, it } from "vitest";
import { sessions } from "../../src/pages/workshops/data";

// One wordless hero per session, shared by both locales
describe("workshops hero image paths", () => {
	it("uses one locale-independent webp per session", () => {
		const paths = sessions.map(
			(s) => `/images/workshops/cloud-del-norte-${s.joinSlug}.webp`,
		);
		expect(new Set(paths).size).toBe(sessions.length);
		for (const p of paths) {
			expect(p).toMatch(
				/^\/images\/workshops\/cloud-del-norte-sa-pro-.+\.webp$/,
			);
			expect(p).not.toMatch(/\.(en|es)\.webp$/);
		}
	});
});
