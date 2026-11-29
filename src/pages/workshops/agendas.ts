// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

// Agenda per session per locale: the top-level sections of each workshop table of contents,
// in the order the workshop lists them. Items are the named and numbered entries
// under each section. Source: the workshop catalog pages linked from data.ts,
// rendered and read on 2026-11-29. Workshop content is in English.
// Regenerate by re-reading the catalog page when a workshop changes.

export interface AgendaSection {
	section: string;
	items: string[];
}

export interface Agendas {
	[key: string]: AgendaSection[];
}

export const agendas: Record<string, Agendas> = {
	en: {
		stepFunctions: [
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
		redshift: [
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
		connect: [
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
		agenticAi: [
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
		transform: [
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
		bedrock: [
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
	es: {
		stepFunctions: [
			{
				section: "Introducción",
				items: [
					"Mi primera máquina de estados",
					"1 - Crear su máquina de estados",
					"2 - Iniciar su máquina de estados",
					"3 - Procesar entrada externa",
				],
			},
			{
				section: "Integración de servicios",
				items: [
					"Solicitud y respuesta",
					"Ejecutar un trabajo (.sync)",
					"Callback con token de tarea",
				],
			},
			{
				section: "Manejo de errores",
				items: [
					"1 - Reintentar después de un error",
					"2 - Capturar errores",
					"3 - Redriven desde el error",
					"4 - Redrive programático",
				],
			},
			{
				section: "Versiones y alias",
				items: [
					"1 - Publicar una versión",
					"2 - Crear un alias",
					"3 - Automatizar despliegues con CloudFormation",
				],
			},
			{
				section: "Optimización de costos",
				items: [
					"1 - Revisar flujo de trabajo estándar",
					"2 - Mover pasos a flujo de trabajo express",
					"3 - Revisar impacto en costos",
				],
			},
			{
				section: "Procesamiento de datos en paralelo",
				items: [
					"1 - Crear flujo de trabajo paralelo",
					"2 - Ejecutar asincrónicamente",
					"3 - Convertir a sincrónico",
					"4 - Monitorear flujo de trabajo",
				],
			},
			{
				section: "Procesamiento de matrices de datos",
				items: [
					"1 - Revisar el flujo de trabajo",
					"2 - Procesar órdenes secuencialmente",
					"3 - Procesar órdenes concurrentemente",
				],
			},
			{
				section: "Casos de uso",
				items: [
					"Integración con Amazon ECS",
					"1 - Crear el flujo de trabajo",
					"2 - Ejecutar el flujo de trabajo",
					"Distributed map",
					"1 - Explorar el conjunto de datos",
					"2 - Crear el flujo de trabajo",
					"3 - Ejecutar el flujo de trabajo",
					"Aprobación humana",
					"1 - Suscribirse al tema SNS",
					"2 - Ejecutar el flujo de trabajo",
					"Integración HTTP externa",
					"1 - Configuración de EventBridge",
					"2 - Configuración de tarea HTTP API",
					"3 - Ejecutar el flujo de trabajo",
					"Procesamiento inteligente de documentos",
					"1 - Diseñar el flujo de trabajo",
					"2 - Ejecutar el flujo de trabajo",
					"Triage agéntico de documentos",
					"1 - Diseñar el flujo de trabajo",
					"2 - Ejecutar el flujo de trabajo",
					"Patrón Saga",
					"1 - Revisar el flujo de trabajo",
					"2 - Implementar el patrón saga",
					"3 - Probar el flujo de trabajo",
					"Resumen de texto",
					"1 - Construir el flujo de trabajo",
					"2 - Ejecutar el flujo de trabajo",
					"Ingestión agéntica RAG con S3 Vectors",
					"1 - Construir la tubería de ingestión",
					"2 - Construir la tubería de consultas",
					"3 - Ejecutar el flujo de trabajo",
				],
			},
			{
				section: "Limpieza",
				items: [],
			},
		],
		redshift: [
			{
				section: "0. Acceso a la cuenta de AWS",
				items: [],
			},
			{
				section: "1. Comenzando",
				items: [],
			},
			{
				section: "2. Diseño de tablas y carga",
				items: [],
			},
			{
				section: "3. Carga continua - ELT",
				items: [],
			},
			{
				section: "4. Compartición de datos",
				items: [],
			},
			{
				section: "5. IA agéntica: Amazon Bedrock y Kiro",
				items: [],
			},
			{
				section: "6. Open Lakehouse con Apache Iceberg",
				items: [],
			},
			{
				section: "7. Operaciones",
				items: [],
			},
		],
		connect: [
			{
				section: "Introducción",
				items: [],
			},
			{
				section: "Requisitos previos",
				items: [],
			},
			{
				section:
					"Lab 1. Desplegar y validar un centro de contactos Amazon Connect Customer",
				items: [
					"Despliegue del centro de contactos",
					"Afirmar un número y validar rápidamente el despliegue",
					"Descripción general de la interfaz de usuario de Amazon Connect Customer",
				],
			},
			{
				section: "Lab 2. Introducción a los flujos",
				items: [
					"Revisar tipos de flujos",
					"Revisar bloques de flujo",
					"Crear un flujo simple",
					"Probar el flujo",
				],
			},
			{
				section:
					"Lab 3. Crear experiencias dinámicas y personalizadas en Amazon Connect Customer",
				items: [
					"Crear colas, perfiles de enrutamiento y configurar usuarios",
					"Política IAM y rol para permitir que Lambda se integre con DynamoDB",
					"Crear tabla DynamoDB para alojar IDs de contactos que establecerán el nivel de membresía",
					"Importar función AWS Lambda para integración e intercambio de datos entre Amazon Connect y DynamoDB",
					"Actualizar su flujo con colas y funciones AWS Lambda",
				],
			},
			{
				section: "Lab 4. Crear bots de IA conversacional",
				items: [
					"Crear un nuevo bot de IA conversacional",
					"Configurar el flujo con bots de IA conversacional",
					"Probar sus bots de IA conversacional",
				],
			},
			{
				section: "Lab 5. Métricas de Amazon Connect Customer",
				items: [],
			},
			{
				section: "Limpieza",
				items: [],
			},
		],
		agenticAi: [
			{
				section: "Introducción a la IA agéntica",
				items: [],
			},
			{
				section: "Lab 1 - Construcción de agentes con Strands Agents SDK",
				items: [
					"Módulo 1 - Construcción del agente",
					"Módulo 2 - Integración con APIs externas",
					"Módulo 3 - Agregar memoria del agente",
					"Módulo 4 - Uso de bases de conocimiento Bedrock para RAG",
					"Módulo 5 - Uso de MCP",
					"Módulo 6 - Exponer el agente a través de API Gateway",
					"Módulo 7 - Agregar observabilidad (opcional)",
					"Módulo 8 - Resumen",
				],
			},
			{
				section: "Ejecutar taller en su propia cuenta de AWS",
				items: [],
			},
			{
				section: "Limpieza",
				items: [],
			},
			{
				section: "Resumen",
				items: [],
			},
		],
		transform: [
			{
				section: "Introducción",
				items: [],
			},
			{
				section: "Configuración",
				items: [
					"Ejecutar el taller en un evento guiado de AWS",
					"Configurar IDE",
					"Configurar Kiro CLI (opcional)",
					"Ejecutar el taller en su propia cuenta de AWS",
					"Configurar su entorno",
					"Desplegar la fábrica de lotes (escalado)",
				],
			},
			{
				section: "Obtener su código",
				items: [
					"Traer su propio código (BYOC)",
					"Usar la muestra pre-provisionada",
				],
			},
			{
				section: "Módulo 1: Aplicar transformaciones",
				items: [
					"1.1 Identificar transformaciones administradas por AWS",
					"1.2 Ejecutar una transformación administrada por AWS",
					"1.3 Autorizar una transformación personalizada",
				],
			},
			{
				section: "Módulo 2: Análisis de base de código",
				items: [
					"2.1 Ejecutar análisis de base de código",
					"2.2 Interpretar resultados",
				],
			},
			{
				section: "Módulo 3: Escalado - Ejecutar transformaciones a gran escala",
				items: [
					"Entender Batch a gran escala",
					"Fase 1: Evaluar la flota",
					"Fase 2: Actualizar basado en la evaluación",
					"Revisar resultados",
				],
			},
			{
				section: "Limpieza",
				items: [],
			},
			{
				section: "Cierre",
				items: [],
			},
		],
		bedrock: [
			{
				section: "Ejecutar desde un evento de AWS o Builder Center",
				items: [
					"Acceso a la consola de Amazon Bedrock",
					"Lanzar entorno de desarrollo",
					"Configuración del asistente de aprendizaje",
					"Configuración de Kiro CLI",
					"Configuración de la extensión Claude Code IDE",
					"Configuración de Claude Code CLI",
				],
			},
			{
				section: "Laboratorios de Amazon Bedrock",
				items: [
					"Laboratorios de conceptos fundamentales",
					"Lab F-1: Introducción a Bedrock",
					"Lab F-2: API InvokeModel",
					"Lab F-3: API Converse",
					"Lab F-4: Parámetros de inferencia",
					"Lab F-5: Uso de herramientas",
					"Lab F-6: API de streaming",
					"Lab F-7: Embeddings",
					"Lab F-8: Introducción a Streamlit",
					"Selección de modelos",
					"Laboratorios de patrones básicos",
					"Lab B-1: Generación de texto",
					"Lab B-2: Generación aumentada por recuperación",
					"Lab B-3: Chatbot",
					"Laboratorios de patrones de texto",
					"Lab I-1: Chatbot con RAG",
					"Lab I-2: Resumen de documentos",
					"Lab I-3: Streaming de respuesta",
					"Lab I-4: Búsqueda de embeddings",
					"Lab I-5: Recomendaciones personalizadas",
					"Lab I-6: Extracción de datos JSON de texto",
					"Lab I-7: Extracción de datos CSV de texto",
					"Laboratorios multimodales e imagen",
					"Lab M-1: Búsqueda de imágenes",
					"Lab M-2: Comprensión de imágenes",
					"Lab M-3: Chatbot multimodal",
					"Laboratorios de seguridad y salvaguardas",
					"Lab S-1: Crear salvaguardas en la consola de AWS",
					"Lab S-2: Crear salvaguardas programáticamente",
					"Lab S-3: Invocar modelos con salvaguardas",
					"Lab S-4: Bloqueo de contenido",
					"Lab S-5: Enmascaramiento de PII",
					"Lab S-6: Bloqueo de ataques de prompt",
					"Identidad y acceso",
				],
			},
			{
				section: "Laboratorios de Strands Agents",
				items: [
					"Fundamentos de Strands",
					"Agentes y aplicaciones agénticas",
					" Mensajes y bloques de contenido",
					"Schema de herramientas",
					"Decoradores de función de herramienta",
					"Salida estructurada",
					"Construir aplicaciones de demostración agénticas",
					"Tópicos intermedios",
					"Prompts y herramientas multimodales",
					"Básicos de ingeniería de contexto",
					"Sub-agentes",
					"Eventos de gancho",
					"Compacción de mensajes",
					"MCP",
					"Laboratorios de casos de uso",
					"Analizador de reseñas de productos",
					"Asistente de cuestionarios",
					"Cuento de datos",
				],
			},
			{
				section: "Laboratorios de AgentCore",
				items: [
					"Fundamentos de AgentCore",
					"Tiempo de ejecución: Configuración",
					"Tiempo de ejecución: Despliegue",
					"Tiempo de ejecución: Cliente",
					"Memoria",
					"Memoria + Tiempo de ejecución",
					"Gateway: Configuración",
					"Gateway: Cliente",
					"Gateway: Búsqueda",
					"Gateway + Tiempo de ejecución",
				],
			},
			{
				section: "Laboratorios de Kiro",
				items: [
					"Lab K-1: MCP",
					"Lab K-2: Steerings",
					"Lab K-3: Skills",
					"Lab K-4: Construir una app",
					"Lab K-5: Construir desafío",
				],
			},
			{
				section: "Laboratorios de Claude Code en Bedrock",
				items: [
					"Lab C-1: MCP",
					"Lab C-2: Steerings",
					"Lab C-3: Skills",
					"Lab C-4: Construir una app",
					"Lab C-5: Construir desafío",
				],
			},
			{
				section: "Ejecutar en su propia cuenta de AWS",
				items: [
					"Acceso a la consola de Amazon Bedrock",
					"Configuración del lab",
				],
			},
			{
				section: "Solución de problemas",
				items: [],
			},
			{
				section: "Conclusión",
				items: [],
			},
		],
	},
};
