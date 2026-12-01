import type { AgendaSection } from "./agendas";
import { agendas } from "./agendas";

export interface WorkshopSession {
	/** key into the workshops.sessions locale block and the agendas.en/es maps */
	id: string;
	/** public/join/<joinSlug>/ redirect page */
	joinSlug: string;
	date: string;
	title: string;
	hours: number;
	workshopUrl: string;
	/** the Meetup event page, used for RSVP */
	meetupUrl: string;
	/** the Meetup event title */
	meetupTitle: string;
	meetUrl: string;
	startTime: string;
	/** true when the session has a locale note (for example an early start) */
	hasNote?: boolean;
	/** true when public/images/workshops/cloud-del-norte-<joinSlug>.webp is published */
	heroImage: boolean;
	agenda: AgendaSection[];
}

export const sessions: WorkshopSession[] = [
	{
		id: "stepFunctions",
		joinSlug: "sa-pro-step-functions-2027-01-12",
		date: "2027-01-12",
		title: "The AWS Step Functions Workshop",
		hours: 3,
		meetupUrl: "https://www.meetup.com/clouddelnorte/events/317652381/",
		meetupTitle: "Step by Step: Hands-On Building Software on AWS",
		workshopUrl:
			"https://catalog.us-east-1.prod.workshops.aws/workshops/9e0368c0-8c49-4bec-a210-8480b51a34ac/en-US",
		meetUrl: "https://meet.google.com/tya-umov-sau",
		heroImage: true,
		startTime: "18:30",
		agenda: agendas.en.stepFunctions,
	},
	{
		id: "redshift",
		joinSlug: "sa-pro-redshift-2027-01-19",
		date: "2027-01-19",
		title: "Amazon Redshift Hands-on",
		hours: 4,
		meetupUrl: "https://www.meetup.com/clouddelnorte/events/317652652/",
		meetupTitle: "Data Warehousing Workshop: Amazon Redshift Build & Query",
		workshopUrl:
			"https://catalog.us-east-1.prod.workshops.aws/workshops/9f29cdba-66c0-445e-8cbb-28a092cb5ba7/en-US",
		meetUrl: "https://meet.google.com/mwc-jpov-rar",
		heroImage: true,
		startTime: "17:30",
		hasNote: true,
		agenda: agendas.en.redshift,
	},
	{
		id: "connect",
		joinSlug: "sa-pro-amazon-connect-2027-01-26",
		date: "2027-01-26",
		title: "Getting started with Amazon Connect",
		hours: 4,
		meetupUrl: "https://www.meetup.com/clouddelnorte/events/317652750/",
		meetupTitle: "Building a Call Center Customers Don't Hate",
		workshopUrl:
			"https://catalog.us-east-1.prod.workshops.aws/workshops/d1f03aa4-9605-4925-aa18-e82819feb069/en-US",
		meetUrl: "https://meet.google.com/diu-qobo-ydp",
		heroImage: true,
		startTime: "17:30",
		hasNote: true,
		agenda: agendas.en.connect,
	},
	{
		id: "agenticAi",
		joinSlug: "sa-pro-agentic-ai-workflows-2027-02-02",
		date: "2027-02-02",
		title: "Building and scaling Agentic AI workflows",
		hours: 2,
		meetupUrl: "https://www.meetup.com/clouddelnorte/events/317652946/",
		meetupTitle: "Agentic AI Hands-On: Memory, RAG, MCP, and APIs",
		workshopUrl:
			"https://catalog.workshops.aws/workshops/eb18d538-bf1f-49b9-9747-c474953deee1/en-US",
		meetUrl: "https://meet.google.com/rem-gahh-wmy",
		heroImage: true,
		startTime: "18:30",
		agenda: agendas.en.agenticAi,
	},
	{
		id: "transform",
		joinSlug: "sa-pro-aws-transform-2027-02-09",
		date: "2027-02-09",
		title: "AWS Transform custom",
		hours: 1,
		meetupUrl: "https://www.meetup.com/clouddelnorte/events/317653002/",
		meetupTitle: "Modernizing Old Code Without Rewriting It by Hand",
		workshopUrl:
			"https://catalog.us-east-1.prod.workshops.aws/workshops/a28c032c-1454-4872-aae0-bae0876283ff/en-US",
		meetUrl: "https://meet.google.com/sis-raso-usq",
		heroImage: true,
		startTime: "18:30",
		agenda: agendas.en.transform,
	},
	{
		id: "bedrock",
		joinSlug: "sa-pro-bedrock-2027-02-16",
		date: "2027-02-16",
		title:
			"Building with Amazon Bedrock featuring Claude Code, Kiro, AgentCore, and Strands Agents",
		hours: 4,
		meetupUrl: "https://www.meetup.com/clouddelnorte/events/317653052/",
		meetupTitle: "Bedrock Buffet: Choose Your AI Adventure",
		workshopUrl:
			"https://catalog.us-east-1.prod.workshops.aws/workshops/cdbce152-b193-43df-8099-908ee2d1a6e4/en-US",
		meetUrl: "https://meet.google.com/dfx-xajs-uhq",
		heroImage: true,
		startTime: "17:30",
		hasNote: true,
		agenda: agendas.en.bedrock,
	},
];

/** short name used on the home page card and in the announcement */
export const shortNames: Record<string, string> = {
	stepFunctions: "Step Functions",
	redshift: "Redshift",
	connect: "Connect",
	agenticAi: "Agentic AI workflows",
	transform: "Transform",
	bedrock: "Bedrock",
};

/** start instant. Jan and Feb 2027 in Denver are MST (UTC-7) */
export function sessionStart(s: WorkshopSession): Date {
	return new Date(`${s.date}T${s.startTime}:00-07:00`);
}

/** meet.clouddelnorte.org vanity link, served by the sep292026-redirect function */
export function vanityJoinUrl(s: WorkshopSession): string {
	return `https://meet.clouddelnorte.org/${s.joinSlug}`;
}

/** the session that has not ended yet, or the last one once the series is over */
export function nextSession(now: Date = new Date()): WorkshopSession {
	const t = now.getTime();
	return (
		sessions.find((s) => sessionStart(s).getTime() + s.hours * 3_600_000 > t) ??
		sessions[sessions.length - 1]
	);
}
