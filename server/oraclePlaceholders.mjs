/**
 * BioSphere AI — Future Phase Database Connectors (Planned)
 * 
 * Strict Guideline Compliance:
 * - Database 2: Oracle Autonomous Database with Vector Support (AI Knowledge Base) -> Planned for later phase. Do NOT connect now.
 * - Database 3: Oracle Autonomous Database (AI Interaction & Training Data) -> Planned for later phase. Do NOT connect now.
 * 
 * This module establishes the architectural boundaries and configuration contracts
 * without inventing fake connections, mock tokens, or simulating fake cloud states.
 */

export const OracleKnowledgeBaseContract = {
  databaseId: 'DB2_ORACLE_VECTOR_KNOWLEDGE_BASE',
  status: 'PLANNED_LATER_PHASE',
  description: 'Stores verified human biology curriculum, peer-reviewed texts, text chunks, and vector embeddings for RAG retrieval.',
  isConnected: false,
  getRetrievalPlan() {
    return {
      status: 'NOT_CONNECTED',
      message: 'Database 2 (Oracle Autonomous Database with Vector Support) is planned for a later phase. No active connection.',
      supportedOperations: ['vector_search', 'hybrid_keyword_vector', 'citation_lookup'],
    };
  },
};

export const OracleInteractionLogsContract = {
  databaseId: 'DB3_ORACLE_AI_INTERACTION_AND_TRAINING',
  status: 'PLANNED_LATER_PHASE',
  description: 'Stores user prompt/response telemetry, token usage, answer evaluations, and curated datasets for fine-tuning.',
  isConnected: false,
  getLoggingPlan() {
    return {
      status: 'NOT_CONNECTED',
      message: 'Database 3 (Oracle Autonomous Database for AI Interactions) is planned for a later phase. No active connection.',
      supportedOperations: ['log_interaction', 'record_feedback', 'export_curated_eval_dataset'],
    };
  },
};
