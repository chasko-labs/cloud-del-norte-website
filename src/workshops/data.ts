// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import type { AgendaSection } from "./agendas";

export interface WorkshopSession {
	/** key into the workshops.sessions locale block */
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
		startTime: "18:30",
		agenda: [
			{
				section: "Getting started",
				items: [
					"My first state machine",
					"1 - Create your state machine",
					"2 - Start your state machine",
					"3 - Process external input",
				],
			},
			{
				section: "Integrating services",
				items: [
					"Request response",
					"Run a job (.sync)",
					"Callback with task token",
				],
			},
			{
				section: "Handling errors",
				items: [
					"1 - Retry after failure",
					"2 - Catch errors",
					"3 - Redrive from failure",
					"4 - Programmatic redrive",
				],
			},
			{
				section: "Versions and aliases",
				items: [
					"1 - Publish a version",
					"2 - Create an alias",
					"3 - Automate deployments with CloudFormation",
				],
			},
			{
				section: "Optimizing costs",
				items: [
					"1 - Review standard workflow",
					"2 - Move steps to express workflow",
					"3 - Review impact on cost",
				],
			},
			{
				section: "Processing data in parallel",
				items: [
					"1 - Create parallel workflow",
					"2 - Run asynchronously",
					"3 - Convert to synchronous",
					"4 - Monitor workflow",
				],
			},
			{
				section: "Processing arrays of data",
				items: [
					"1 - Review the workflow",
					"2 - Process orders sequentially",
					"3 - Process orders concurrently",
				],
			},
			{
				section: "Use cases",
				items: [
					"Integrate with Amazon ECS",
					"1 - Create the workflow",
					"2 - Run the workflow",
					"Distributed map",
					"1 - Explore the dataset",
					"2 - Create the workflow",
					"3 - Run the workflow",
					"Human approval",
					"1 - Subscribe to SNS topic",
					"2 - Run the workflow",
					"External HTTP integration",
					"1 - EventBridge configurations",
					"2 - HTTP API task config",
					"3 - Run the workflow",
					"Intelligent document processing",
					"1 - Design the workflow",
					"2 - Execute the workflow",
					"Agentic document triage",
					"1 - Design the workflow",
					"2 - Execute the workflow",
					"Saga pattern",
					"1 - Review the workflow",
					"2 - Implement the saga pattern",
					"3 - Test the workflow",
					"Text summarization",
					"1 - Build the workflow",
					"2 - Execute the workflow",
					"S3 Vectors agentic RAG ingestion",
					"1 - Build the ingest pipeline",
					"2 - Build the query pipeline",
					"3 - Execute the workflow",
				],
			},
			{
				section: "Clean up",
				items: [],
			},
		],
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
		startTime: "17:30",
		hasNote: true,
		agenda: [
			{
				section: "0. AWS Account Access",
				items: [],
			},
			{
				section: "1. Getting Started",
				items: [],
			},
			{
				section: "2. Table Design and Load",
				items: [],
			},
			{
				section: "3. Ongoing Load - ELT",
				items: [],
			},
			{
				section: "4. Data Sharing",
				items: [],
			},
			{
				section: "5. Agentic AI: Amazon Bedrock & Kiro",
				items: [],
			},
			{
				section: "6. Open Lakehouse with Apache Iceberg",
				items: [],
			},
			{
				section: "7. Operations",
				items: [],
			},
		],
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
		startTime: "17:30",
		hasNote: true,
		agenda: [
			{
				section: "Introduction",
				items: [],
			},
			{
				section: "Prerequisites",
				items: [],
			},
			{
				section:
					"Lab 1. Deploy and Validate an Amazon Connect Customer Contact Center",
				items: [
					"Contact Center Deployment",
					"Claim a Number and Quickly Validate the Deployment",
					"Amazon Connect Customer UI Overview",
				],
			},
			{
				section: "Lab 2. Introduction to Flows",
				items: [
					"Review Flow Types",
					"Review Flow Blocks",
					"Create a Simple Flow",
					"Test the Flow",
				],
			},
			{
				section:
					"Lab 3. Creating dynamic, personalized experiences in Amazon Connect Customer",
				items: [
					"Create Queues, Routing Profiles, and configure Users",
					"IAM Policy and Role to allow Lambda to integrate with DynamoDB",
					"Create DynamoDB Table to host Contact IDs that will set Membership Level",
					"Import AWS Lambda function for integration and data exchange between Amazon Connect & DynamoDB",
					"Update your Flow with Queues and AWS Lambda functions",
				],
			},
			{
				section: "Lab 4. Create Conversational AI Bots",
				items: [
					"Create a new Conversational AI Bot",
					"Configure the Flow with Conversational AI Bots",
					"Test your Conversational AI Bots",
				],
			},
			{
				section: "Lab 5. Amazon Connect Customer Metrics",
				items: [],
			},
			{
				section: "Clean Up",
				items: [],
			},
		],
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
		startTime: "18:30",
		agenda: [
			{
				section: "Introduction to Agentic AI",
				items: [],
			},
			{
				section: "Lab 1 - Building agents with Strands Agents SDK",
				items: [
					"Module 1 - Building the agent",
					"Module 2 - Integration with external APIs",
					"Module 3 - Adding agent memory",
					"Module 4 - Using Bedrock Knowledge Bases for RAG",
					"Module 5 - Using MCP",
					"Module 6 - Exposing the agent via API Gateway",
					"Module 7 - Adding observability (optional)",
					"Module 8 - Summary",
				],
			},
			{
				section: "Running workshop in your own AWS account",
				items: [],
			},
			{
				section: "Clean up",
				items: [],
			},
			{
				section: "Summary",
				items: [],
			},
		],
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
		startTime: "18:30",
		agenda: [
			{
				section: "Introduction",
				items: [],
			},
			{
				section: "Setup and Configuration",
				items: [
					"Running the Workshop at an AWS Guided Event",
					"Configure IDE",
					"Configure Kiro CLI (Optional)",
					"Running the Workshop in your own AWS Account",
					"Configure Your Environment",
					"Deploy the Batch Factory (Scaling)",
				],
			},
			{
				section: "Get Your Code",
				items: ["Bring Your Own Code (BYOC)", "Use the Pre-Provisioned Sample"],
			},
			{
				section: "Module 1: Apply Transformations",
				items: [
					"1.1 Identify AWS-Managed Transformations",
					"1.2 Run an AWS-Managed Transformation",
					"1.3 Author a Custom Transformation",
				],
			},
			{
				section: "Module 2: Codebase Analysis",
				items: ["2.1 Run Codebase Analysis", "2.2 Interpret Results"],
			},
			{
				section: "Module 3: Scaling - Run Transformations at Scale",
				items: [
					"Understand Batch at Scale",
					"Phase 1: Assess the Fleet",
					"Phase 2: Upgrade Based on Assessment",
					"Review Results",
				],
			},
			{
				section: "Cleanup",
				items: [],
			},
			{
				section: "Wrap Up",
				items: [],
			},
		],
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
		startTime: "17:30",
		hasNote: true,
		agenda: [
			{
				section: "Running from an AWS event or Builder Center",
				items: [
					"Amazon Bedrock console access",
					"Launch development environment",
					"Learning assistant setup",
					"Kiro CLI setup",
					"Claude Code IDE extension setup",
					"Claude Code CLI setup",
				],
			},
			{
				section: "Amazon Bedrock labs",
				items: [
					"Foundational concepts labs",
					"Lab F-1: Bedrock introduction",
					"Lab F-2: InvokeModel API",
					"Lab F-3: Converse API",
					"Lab F-4: Inference parameters",
					"Lab F-5: Tool use",
					"Lab F-6: Streaming API",
					"Lab F-7: Embeddings",
					"Lab F-8: Intro to Streamlit",
					"Model selection",
					"Basic patterns labs",
					"Lab B-1: Text generation",
					"Lab B-2: Retrieval-Augmented Generation",
					"Lab B-3: Chatbot",
					"Text patterns labs",
					"Lab I-1: Chatbot with RAG",
					"Lab I-2: Document summarization",
					"Lab I-3: Response streaming",
					"Lab I-4: Embeddings search",
					"Lab I-5: Personalized recommendations",
					"Lab I-6: Extracting JSON data from text",
					"Lab I-7: Extracting CSV data from text",
					"Multimodal & image labs",
					"Lab M-1: Image search",
					"Lab M-2: Image understanding",
					"Lab M-3: Multimodal chatbot",
					"Security & safeguards labs",
					"Lab S-1: Creating guardrails in the AWS Console",
					"Lab S-2: Creating guardrails programmatically",
					"Lab S-3: Invoking models with guardrails",
					"Lab S-4: Content blocking",
					"Lab S-5: PII masking",
					"Lab S-6: Prompt attack blocking",
					"Identity and Access Management",
				],
			},
			{
				section: "Strands Agents labs",
				items: [
					"Strands fundamentals",
					"Agents and agentic applications",
					"Messages and content blocks",
					"Tool schema",
					"Tool function decorators",
					"Structured output",
					"Building agentic demo apps",
					"Intermediate topics",
					"Multimodal prompts and tools",
					"Context engineering basics",
					"Sub-agents",
					"Event hooks",
					"Message compaction",
					"MCP",
					"Use case labs",
					"Product review analyzer",
					"Quiz assistant",
					"Data storyteller",
				],
			},
			{
				section: "AgentCore labs",
				items: [
					"AgentCore fundamentals",
					"Runtime: Setup",
					"Runtime: Deploy",
					"Runtime: Client",
					"Memory",
					"Memory + Runtime",
					"Gateway: Setup",
					"Gateway: Client",
					"Gateway: Search",
					"Gateway + Runtime",
				],
			},
			{
				section: "Kiro labs",
				items: [
					"Lab K-1: MCP",
					"Lab K-2: Steering",
					"Lab K-3: Skills",
					"Lab K-4: Build an app",
					"Lab K-5: Build challenge",
				],
			},
			{
				section: "Claude Code on Bedrock labs",
				items: [
					"Lab C-1: MCP",
					"Lab C-2: Steering",
					"Lab C-3: Skills",
					"Lab C-4: Build an app",
					"Lab C-5: Build challenge",
				],
			},
			{
				section: "Running in your own AWS account",
				items: ["Amazon Bedrock console access", "Lab setup"],
			},
			{
				section: "Troubleshooting",
				items: [],
			},
			{
				section: "Conclusion",
				items: [],
			},
		],
	},
];
