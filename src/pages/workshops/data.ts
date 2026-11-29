export interface WorkshopSession {
	date: string;
	title: string;
	hours: number;
	summary: string;
	workshopUrl: string;
	startTime: string;
	note?: string;
}

export const sessions: WorkshopSession[] = [
	{
		date: "2027-01-12",
		title: "Step Functions Workshop",
		hours: 3,
		summary: "Chain steps together so one failure does not kill the whole job",
		workshopUrl:
			"https://catalog.us-east-1.prod.workshops.aws/workshops/9e0368c0-8c49-4bec-a210-8480b51a34ac/en-US",
		startTime: "18:30",
	},
	{
		date: "2027-01-19",
		title: "Amazon Redshift Hands-on",
		hours: 4,
		summary: "Store and query a lot of data",
		workshopUrl:
			"https://catalog.us-east-1.prod.workshops.aws/workshops/9f29cdba-66c0-445e-8cbb-28a092cb5ba7/en-US",
		startTime: "17:30",
	},
	{
		date: "2027-01-26",
		title: "Getting started with Amazon Connect Customer",
		hours: 4,
		summary: "Contact center: flows, queues, routing, Lex, analytics",
		workshopUrl:
			"https://catalog.us-east-1.prod.workshops.aws/workshops/d1f03aa4-9605-4925-aa18-e82819feb069/en-US",
		startTime: "17:30",
	},
	{
		date: "2027-02-02",
		title: "Building and scaling Agentic AI workflows",
		hours: 2,
		summary:
			"Lambda plus Step Functions; how it scales and what it costs when busy",
		workshopUrl:
			"https://catalog.workshops.aws/workshops/eb18d538-bf1f-49b9-9747-c474953deee1/en-US",
		startTime: "18:30",
	},
	{
		date: "2027-02-09",
		title: "AWS Transform custom",
		hours: 1,
		summary:
			"Move old code to AWS and modernize it; short lab, extra time for questions",
		workshopUrl:
			"https://catalog.us-east-1.prod.workshops.aws/workshops/a28c032c-1454-4872-aae0-bae0876283ff/en-US",
		startTime: "18:30",
	},
	{
		date: "2027-02-16",
		title:
			"Building with Amazon Bedrock featuring Claude Code, Kiro, AgentCore, and Strands Agents",
		hours: 4,
		summary: "Bedrock and AgentCore together, with guardrails. Capstone.",
		workshopUrl:
			"https://catalog.us-east-1.prod.workshops.aws/workshops/cdbce152-b193-43df-8099-908ee2d1a6e4/en-US",
		startTime: "17:30",
	},
];

// shared evening agenda for all sessions
export const eveningAgenda = [
	{ time: "18:30-18:35", description: "Poll" },
	{ time: "18:35-19:45", description: "Lab in breakouts" },
	{ time: "19:45-20:00", description: "Break" },
	{ time: "20:00-20:25", description: "Share what broke and what it costs" },
	{ time: "20:25-20:30", description: "Close" },
] as const;

// early-start evening agenda (for 4-hour sessions that start at 5:30pm)
export const eveningAgendaEarlyStart = [
	{ time: "17:30-17:35", description: "Poll" },
	{ time: "17:35-18:45", description: "Lab in breakouts" },
	{ time: "18:45-19:00", description: "Break" },
	{ time: "19:00-19:25", description: "Share what broke and what it costs" },
	{ time: "19:25-19:30", description: "Close" },
] as const;
