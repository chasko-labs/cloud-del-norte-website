// CloudFront Function: sep292026-redirect
// Runtime: cloudfront-js-2.0, Event: viewer-request
// Vanity redirects for meet.clouddelnorte.org -> Google Meet rooms.
// Mirror of the LIVE function code; deploy via update-function + publish-function.

// biome-ignore lint/correctness/noUnusedVariables: CloudFront invokes handler() by name at the edge
function handler(event) {
	var req = event.request;
	var uri = req.uri;
	// Vanity paths for meetups -> Google Meet rooms (302, no query forwarded).
	var MEET_URL = "https://meet.google.com/qst-czph-egy";
	var OCT31_URL = "https://meet.google.com/xrk-gbjv-gfh";
	var NOV28_URL = "https://meet.google.com/eno-iera-dfe";
	var SEGURAWS_NOV19_URL = "https://streamyard.com/watch/FHJnr4f2j72g";
	// Dec 17 2026 ember build night (meetings listing, not the SA Pro series).
	var EMBER_DEC17_URL = "https://meet.google.com/dok-ondc-cxa";
	// Dec 26 2026 open-weights session (meetings listing).
	var OPEN_WEIGHTS_DEC26_URL = "https://meet.google.com/ypa-atft-gaf";
	// SA Pro workshop series (Tue Jan 12 - Feb 16, 2027). Same slugs as
	// clouddelnorte.org/join/<slug>/ and the meetUrl values in src/pages/workshops/data.ts.
	var SA_PRO = {
		"sa-pro-step-functions-2027-01-12": "https://meet.google.com/tya-umov-sau",
		"sa-pro-redshift-2027-01-19": "https://meet.google.com/mwc-jpov-rar",
		"sa-pro-amazon-connect-2027-01-26": "https://meet.google.com/diu-qobo-ydp",
		"sa-pro-agentic-ai-workflows-2027-02-02":
			"https://meet.google.com/rem-gahh-wmy",
		"sa-pro-aws-transform-2027-02-09": "https://meet.google.com/sis-raso-usq",
		"sa-pro-bedrock-2027-02-16": "https://meet.google.com/dfx-xajs-uhq",
	};
	var target = null;
	var slug = uri.replace(/^\/+|\/+$/g, "");
	if (uri === "/sep292026" || uri === "/sep292026/") {
		target = MEET_URL;
	} else if (uri === "/seguraws-nov19" || uri === "/seguraws-nov19/") {
		target = SEGURAWS_NOV19_URL;
	} else if (uri === "/oct312026" || uri === "/oct312026/") {
		target = OCT31_URL;
	} else if (
		uri === "/nov282026" ||
		uri === "/nov282026/" ||
		uri === "/nov2" ||
		uri === "/nov2/"
	) {
		target = NOV28_URL;
	} else if (uri === "/ember-dec-17-2026" || uri === "/ember-dec-17-2026/") {
		target = EMBER_DEC17_URL;
	} else if (
		uri === "/open-weights-dec-26-2026" ||
		uri === "/open-weights-dec-26-2026/"
	) {
		target = OPEN_WEIGHTS_DEC26_URL;
	} else if (
		typeof SA_PRO[slug] === "string" &&
		slug.indexOf("sa-pro-") === 0
	) {
		target = SA_PRO[slug];
	}
	if (target) {
		return {
			statusCode: 302,
			statusDescription: "Found",
			headers: {
				location: { value: target },
				"cache-control": { value: "public, max-age=300" },
			},
		};
	}
	// Everything else goes to the meetings portal (mirrors the old ALB root_redirect).
	return {
		statusCode: 302,
		statusDescription: "Found",
		headers: {
			location: { value: "https://clouddelnorte.org/meetings/" },
			"cache-control": { value: "public, max-age=300" },
		},
	};
}
