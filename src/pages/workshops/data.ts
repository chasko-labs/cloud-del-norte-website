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
		title: "Step Functions Workshop",
		hours: 3,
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
		title: "Getting started with Amazon Connect Customer",
		hours: 4,
		workshopUrl:
			"https://catalog.us-east-1.prod.workshops.aws/workshops/d1f03aa4-9605-4925-aa18-e82819feb069/en-US",
		meetUrl: "https://meet.google.com/diu-qobo-ydp",
		heroImage: false,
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
		workshopUrl:
			"https://catalog.us-east-1.prod.workshops.aws/workshops/a28c032c-1454-4872-aae0-bae0876283ff/en-US",
		meetUrl: "https://meet.google.com/sis-raso-usq",
		heroImage: true,
		startTime: "18:30",
		agenda: agendas.en.transform,
	},
	{
		id: "bedrock",
		joinSlug: "sa-pro-bedrock-capstone-2027-02-16",
		date: "2027-02-16",
		title:
			"Building with Amazon Bedrock featuring Claude Code, Kiro, AgentCore, and Strands Agents",
		hours: 4,
		workshopUrl:
			"https://catalog.us-east-1.prod.workshops.aws/workshops/cdbce152-b193-43df-8099-908ee2d1a6e4/en-US",
		meetUrl: "https://meet.google.com/dfx-xajs-uhq",
		heroImage: true,
		startTime: "17:30",
		hasNote: true,
		agenda: agendas.en.bedrock,
	},
];
