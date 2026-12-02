/**
 * BioSphere AI — Database 2: Turso Scientific Knowledge Layer (K-1 through K-10)
 * 
 * Official 9 Knowledge Domains + Central Coordination Architecture:
 * 
 * K-1:  Biochemistry & Molecular Biology
 * K-2:  Cell Biology
 * K-3:  Genetics & Genomics
 * K-4:  Human Anatomy (Strictly Independent Male and Female Anatomical Representations)
 * K-5:  Human Physiology
 * K-6:  Developmental Biology & Embryology
 * K-7:  Immunology & Pathology
 * K-8:  Pharmacology & Medical Biology
 * K-9:  Human Evolution & Ecology
 * K-10: Central Coordination Database (Registry, Cross-Domain Routing, Ingestion Tracking)
 */

import dns from 'dns';
try { dns.setDefaultResultOrder('ipv4first'); } catch (e) {}
import { createClient } from '@libsql/client';
import dotenv from 'dotenv';
dotenv.config();

export const K_DATABASE_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const K_DATABASE_METADATA = {
  1: {
    id: 'K-1',
    role: 'knowledge_domain',
    domainNumber: 1,
    domainCode: 'BIOCHEM_MOL',
    discipline: 'biochemistry_molecular',
    title: 'Biochemistry & Molecular Biology',
    description: 'Proteins, enzymes, biomolecules, metabolic pathways, DNA replication, transcription, translation, and bioenergetics.',
  },
  2: {
    id: 'K-2',
    role: 'knowledge_domain',
    domainNumber: 2,
    domainCode: 'CELL_BIO',
    discipline: 'cell_biology',
    title: 'Cell Biology',
    description: 'Cell structure, membrane transport, organelles (nucleus, mitochondria, ER, Golgi), division (mitosis/meiosis), and signaling.',
  },
  3: {
    id: 'K-3',
    role: 'knowledge_domain',
    domainNumber: 3,
    domainCode: 'GENETICS_GENOMICS',
    discipline: 'genetics_genomics',
    title: 'Genetics & Genomics',
    description: 'Genes, genomes, chromosomes, Mendelian inheritance, mutations, genetic variation, functional genomics, and sequencing.',
  },
  4: {
    id: 'K-4',
    role: 'knowledge_domain',
    domainNumber: 4,
    domainCode: 'HUMAN_ANATOMY',
    discipline: 'human_anatomy',
    title: 'Human Anatomy',
    description: 'Gross anatomy of all 11 organ systems, skeletal, muscular, histology, and strictly independent male and female reproductive anatomy.',
  },
  5: {
    id: 'K-5',
    role: 'knowledge_domain',
    domainNumber: 5,
    domainCode: 'HUMAN_PHYSIOLOGY',
    discipline: 'human_physiology',
    title: 'Human Physiology',
    description: 'Organ-system dynamics, homeostasis, hemodynamics, respiration, renal clearance, digestion, neural and endocrine regulation.',
  },
  6: {
    id: 'K-6',
    role: 'knowledge_domain',
    domainNumber: 6,
    domainCode: 'DEV_EMBRYO',
    discipline: 'developmental_embryology',
    title: 'Developmental Biology & Embryology',
    description: 'Gametogenesis, fertilization, cleavage, gastrulation, germ layers, organogenesis, human embryonic and fetal development.',
  },
  7: {
    id: 'K-7',
    role: 'knowledge_domain',
    domainNumber: 7,
    domainCode: 'IMMUNO_PATHO',
    discipline: 'immunology_pathology',
    title: 'Immunology & Pathology',
    description: 'Innate and adaptive immunity, antibodies, cytokines, cellular injury, inflammation, disease mechanisms, and histopathology.',
  },
  8: {
    id: 'K-8',
    role: 'knowledge_domain',
    domainNumber: 8,
    domainCode: 'PHARMA_MED',
    discipline: 'pharmacology_medical',
    title: 'Pharmacology & Medical Biology',
    description: 'Drug classes, mechanisms of action, pharmacokinetics (ADME), pharmacodynamics, receptor targets, and clinical terminology.',
  },
  9: {
    id: 'K-9',
    role: 'knowledge_domain',
    domainNumber: 9,
    domainCode: 'EVO_ECOLOGY',
    discipline: 'evolution_ecology',
    title: 'Human Evolution & Ecology',
    description: 'Hominin fossil record, evolutionary biology, natural selection, human genetic variation, population genetics, and ecosystems.',
  },
  10: {
    id: 'K-10',
    role: 'central_coordination',
    domainNumber: 10,
    domainCode: 'CENTRAL_COORD',
    discipline: 'central_coordination',
    title: 'Central Coordination Database',
    description: 'Coordinates K-1 through K-9: Domain registry, cross-domain entity directory, cross-domain relationships, and ingestion tracking.',
  },
};

// Client pool for K-1..K-10
const kClientPool = new Map();

/**
 * Get configuration for a specific K database (1 to 10)
 */
export function getKConfig(num) {
  const n = Number(num);
  if (!K_DATABASE_IDS.includes(n)) {
    throw new Error(`Invalid K database identifier: ${num}. Expected 1 through 10.`);
  }

  const url = process.env[`K_${n}_DATABASE_URL`] || process.env[`TURSO_KNOWLEDGE_${n}_URL`];
  const authToken = process.env[`K_${n}_AUTH_TOKEN`] || process.env[`TURSO_KNOWLEDGE_${n}_AUTH_TOKEN`];

  return {
    num: n,
    id: `K-${n}`,
    metadata: K_DATABASE_METADATA[n],
    configured: Boolean(url && authToken),
    url: url || null,
    authToken: authToken || null,
  };
}

/**
 * Get or create client for K database
 */
export function getKClient(num) {
  const n = Number(num);
  if (!K_DATABASE_IDS.includes(n)) {
    throw new Error(`Invalid K database identifier: ${num}. Expected 1 through 10.`);
  }

  if (kClientPool.has(n)) {
    return kClientPool.get(n);
  }

  const cfg = getKConfig(n);
  if (!cfg.configured) {
    throw new Error(`Credentials for K-${n} are missing from backend environment (.env).`);
  }

  const client = createClient({
    url: cfg.url,
    authToken: cfg.authToken,
  });

  kClientPool.set(n, client);
  return client;
}

// ============================================================================
// Schemas: K-1 through K-9 (Knowledge Databases)
// ============================================================================

const K_KNOWLEDGE_MIGRATION_STATEMENTS = [
  // 1. Scientific Topics Table
  `CREATE TABLE IF NOT EXISTS scientific_topics (
    topic_id TEXT PRIMARY KEY,
    domain_number INTEGER NOT NULL,
    domain_id TEXT NOT NULL,
    title TEXT NOT NULL,
    subtopic TEXT NOT NULL,
    category TEXT NOT NULL,
    summary TEXT NOT NULL,
    difficulty_level TEXT NOT NULL DEFAULT 'intermediate',
    curriculum_standards TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );`,

  `CREATE INDEX IF NOT EXISTS idx_topics_domain ON scientific_topics(domain_id);`,
  `CREATE INDEX IF NOT EXISTS idx_topics_subtopic ON scientific_topics(subtopic);`,

  // 2. Scientific Concepts Table
  `CREATE TABLE IF NOT EXISTS scientific_concepts (
    concept_id TEXT PRIMARY KEY,
    topic_id TEXT NOT NULL,
    name TEXT NOT NULL,
    scientific_name TEXT,
    definition TEXT NOT NULL,
    detailed_explanation TEXT NOT NULL,
    mechanisms TEXT,
    structural_data TEXT,
    anatomical_sex_distinction TEXT DEFAULT 'neutral',
    clinical_or_educational_notes TEXT,
    external_identifiers TEXT,
    sources TEXT,
    keywords TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (topic_id) REFERENCES scientific_topics(topic_id) ON DELETE CASCADE
  );`,

  `CREATE INDEX IF NOT EXISTS idx_concepts_name ON scientific_concepts(name);`,
  `CREATE INDEX IF NOT EXISTS idx_concepts_topic ON scientific_concepts(topic_id);`,
  `CREATE INDEX IF NOT EXISTS idx_concepts_sex ON scientific_concepts(anatomical_sex_distinction);`,

  // 3. Scientific Relationships Table
  `CREATE TABLE IF NOT EXISTS scientific_relationships (
    relationship_id TEXT PRIMARY KEY,
    source_entity TEXT NOT NULL,
    relationship_type TEXT NOT NULL,
    target_entity TEXT NOT NULL,
    target_domain_number INTEGER,
    description TEXT NOT NULL,
    evidence_source TEXT,
    created_at TEXT NOT NULL
  );`,

  `CREATE INDEX IF NOT EXISTS idx_rel_source ON scientific_relationships(source_entity);`,
  `CREATE INDEX IF NOT EXISTS idx_rel_target ON scientific_relationships(target_entity);`,

  // 4. Large Dataset & Repository References Table
  `CREATE TABLE IF NOT EXISTS large_dataset_references (
    reference_id TEXT PRIMARY KEY,
    repository_name TEXT NOT NULL,
    accession_id TEXT NOT NULL,
    title TEXT NOT NULL,
    scientific_purpose TEXT NOT NULL,
    file_format TEXT NOT NULL,
    file_size_bytes INTEGER NOT NULL,
    storage_path TEXT NOT NULL,
    download_url TEXT NOT NULL,
    license TEXT NOT NULL,
    verification_hash TEXT,
    verified_at TEXT NOT NULL
  );`,

  `CREATE INDEX IF NOT EXISTS idx_dataset_repo ON large_dataset_references(repository_name);`,
  `CREATE INDEX IF NOT EXISTS idx_dataset_accession ON large_dataset_references(accession_id);`,

  // 5. Scientific Evidence & Measurements Records Table
  `CREATE TABLE IF NOT EXISTS scientific_evidence_records (
    evidence_id TEXT PRIMARY KEY,
    topic_id TEXT NOT NULL,
    entity_name TEXT NOT NULL,
    evidence_type TEXT NOT NULL,
    data_payload TEXT NOT NULL,
    source_repository TEXT NOT NULL,
    accession_id TEXT NOT NULL,
    citation TEXT,
    created_at TEXT NOT NULL
  );`,
  `CREATE INDEX IF NOT EXISTS idx_evid_entity ON scientific_evidence_records(entity_name);`,
  `CREATE INDEX IF NOT EXISTS idx_evid_accession ON scientific_evidence_records(accession_id);`
];

// ============================================================================
// Schemas: K-10 (Central Coordination Database)
// ============================================================================

const K10_COORDINATION_MIGRATION_STATEMENTS = [
  // 1. Domain Registry (K-1 through K-9 tracking)
  `CREATE TABLE IF NOT EXISTS domain_registry (
    domain_number INTEGER PRIMARY KEY,
    database_id TEXT NOT NULL,
    domain_name TEXT NOT NULL,
    domain_code TEXT NOT NULL,
    description TEXT NOT NULL,
    primary_entity_types TEXT NOT NULL,
    record_count INTEGER NOT NULL DEFAULT 0,
    topic_count INTEGER NOT NULL DEFAULT 0,
    last_synced_at TEXT,
    connection_status TEXT NOT NULL DEFAULT 'ACTIVE'
  );`,

  // 2. Cross-Domain Entity Directory
  `CREATE TABLE IF NOT EXISTS cross_domain_entity_directory (
    directory_id TEXT PRIMARY KEY,
    entity_name TEXT NOT NULL,
    canonical_name TEXT NOT NULL,
    primary_domain INTEGER NOT NULL,
    related_domains TEXT NOT NULL,
    primary_record_id TEXT NOT NULL,
    topic_hint TEXT NOT NULL,
    synonyms TEXT,
    updated_at TEXT NOT NULL
  );`,

  `CREATE INDEX IF NOT EXISTS idx_cd_entity_name ON cross_domain_entity_directory(entity_name);`,
  `CREATE INDEX IF NOT EXISTS idx_cd_primary_domain ON cross_domain_entity_directory(primary_domain);`,

  // 3. Cross-Domain Relationships
  `CREATE TABLE IF NOT EXISTS cross_domain_relationships (
    cross_rel_id TEXT PRIMARY KEY,
    source_domain INTEGER NOT NULL,
    source_entity TEXT NOT NULL,
    relationship_type TEXT NOT NULL,
    target_domain INTEGER NOT NULL,
    target_entity TEXT NOT NULL,
    description TEXT NOT NULL,
    created_at TEXT NOT NULL
  );`,

  `CREATE INDEX IF NOT EXISTS idx_cd_rel_source ON cross_domain_relationships(source_entity);`,
  `CREATE INDEX IF NOT EXISTS idx_cd_rel_target ON cross_domain_relationships(target_entity);`,

  // 4. Ingestion Jobs Tracking
  `CREATE TABLE IF NOT EXISTS ingestion_jobs (
    job_id TEXT PRIMARY KEY,
    target_database TEXT NOT NULL,
    domain_name TEXT NOT NULL,
    source_repository TEXT NOT NULL,
    records_ingested INTEGER NOT NULL,
    records_skipped INTEGER NOT NULL,
    status TEXT NOT NULL,
    bytes_downloaded INTEGER NOT NULL DEFAULT 0,
    started_at TEXT NOT NULL,
    completed_at TEXT,
    verification_report TEXT
  );`,

  `CREATE INDEX IF NOT EXISTS idx_jobs_db ON ingestion_jobs(target_database);`,

  // 5. Coordination Lookup Cache
  `CREATE TABLE IF NOT EXISTS coordination_lookup_cache (
    query_hash TEXT PRIMARY KEY,
    raw_query TEXT NOT NULL,
    resolved_primary_domain INTEGER NOT NULL,
    resolved_databases TEXT NOT NULL,
    matched_entities TEXT NOT NULL,
    resolved_at TEXT NOT NULL
  );`,

  // 6. Ingestion Runs Tracking
  `CREATE TABLE IF NOT EXISTS ingestion_runs (
    run_id TEXT PRIMARY KEY,
    run_name TEXT NOT NULL,
    target_scope TEXT NOT NULL,
    target_per_db_bytes INTEGER NOT NULL,
    total_target_bytes INTEGER NOT NULL,
    actual_bytes_persisted INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL,
    started_at TEXT NOT NULL,
    completed_at TEXT,
    summary TEXT
  );`,

  // 7. Ingestion Checkpoints Tracking
  `CREATE TABLE IF NOT EXISTS ingestion_checkpoints (
    checkpoint_id TEXT PRIMARY KEY,
    run_id TEXT NOT NULL,
    database_id TEXT NOT NULL,
    domain_number INTEGER NOT NULL,
    source_repository TEXT NOT NULL,
    dataset_id TEXT NOT NULL,
    cursor_position TEXT,
    records_fetched INTEGER NOT NULL DEFAULT 0,
    records_inserted INTEGER NOT NULL DEFAULT 0,
    records_skipped INTEGER NOT NULL DEFAULT 0,
    records_failed INTEGER NOT NULL DEFAULT 0,
    bytes_fetched INTEGER NOT NULL DEFAULT 0,
    bytes_persisted INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL,
    error_details TEXT,
    last_checkpoint_at TEXT NOT NULL
  );`,
  `CREATE INDEX IF NOT EXISTS idx_chk_run ON ingestion_checkpoints(run_id);`,
  `CREATE INDEX IF NOT EXISTS idx_chk_db ON ingestion_checkpoints(database_id);`,

  // 8. Database Storage Metrics (Before & After)
  `CREATE TABLE IF NOT EXISTS database_storage_metrics (
    metric_id TEXT PRIMARY KEY,
    run_id TEXT NOT NULL,
    database_id TEXT NOT NULL,
    domain_number INTEGER NOT NULL,
    measurement_time TEXT NOT NULL,
    phase TEXT NOT NULL,
    page_count INTEGER NOT NULL,
    page_size INTEGER NOT NULL,
    raw_sqlite_bytes INTEGER NOT NULL,
    payload_text_bytes INTEGER NOT NULL,
    concept_count INTEGER NOT NULL,
    topic_count INTEGER NOT NULL,
    relationship_count INTEGER NOT NULL,
    reference_count INTEGER NOT NULL
  );`,
  `CREATE INDEX IF NOT EXISTS idx_dsm_run ON database_storage_metrics(run_id);`
];

/**
 * Run migrations on a specific K database
 */
export async function runKMigrations(num) {
  const n = Number(num);
  const client = getKClient(n);

  if (n === 10) {
    // Run K-10 Central Coordination Migrations
    for (const stmt of K10_COORDINATION_MIGRATION_STATEMENTS) {
      await client.execute(stmt);
    }
    return { success: true, database: 'K-10', role: 'central_coordination' };
  } else {
    // Run K-1..K-9 Scientific Knowledge Migrations
    for (const stmt of K_KNOWLEDGE_MIGRATION_STATEMENTS) {
      await client.execute(stmt);
    }
    return { success: true, database: `K-${n}`, role: 'knowledge_domain' };
  }
}

/**
 * Run migrations across all 10 databases
 */
export async function runAllKMigrations() {
  const results = {};
  for (const id of K_DATABASE_IDS) {
    try {
      results[`K-${id}`] = await runKMigrations(id);
    } catch (err) {
      results[`K-${id}`] = { success: false, error: err.message };
      console.error(`[Turso K-${id}] Migration error:`, err.message);
    }
  }
  return results;
}

/**
 * Health check on all 10 K databases without exposing secrets
 */
export async function checkAllKHealth() {
  const status = {
    allConnected: true,
    databases: {},
    totalDatabases: K_DATABASE_IDS.length,
  };

  for (const id of K_DATABASE_IDS) {
    const cfg = getKConfig(id);
    if (!cfg.configured) {
      status.databases[`K-${id}`] = {
        id: `K-${id}`,
        title: cfg.metadata.title,
        connected: false,
        error: 'Missing environment configuration in .env',
      };
      status.allConnected = false;
      continue;
    }

    try {
      const client = getKClient(id);
      await client.execute('SELECT 1 as live;');
      const tableRes = await client.execute("SELECT name FROM sqlite_master WHERE type='table';");
      const tables = tableRes.rows.map(r => r.name).filter(n => !n.startsWith('sqlite_'));

      let topicCount = 0;
      let conceptCount = 0;
      let referenceCount = 0;

      if (id === 10) {
        let registryCount = 0;
        let directoryCount = 0;
        let jobCount = 0;
        if (tables.includes('domain_registry')) {
          const r1 = await client.execute('SELECT COUNT(*) as c FROM domain_registry;');
          registryCount = Number(r1.rows[0].c);
        }
        if (tables.includes('cross_domain_entity_directory')) {
          const r2 = await client.execute('SELECT COUNT(*) as c FROM cross_domain_entity_directory;');
          directoryCount = Number(r2.rows[0].c);
        }
        if (tables.includes('ingestion_jobs')) {
          const r3 = await client.execute('SELECT COUNT(*) as c FROM ingestion_jobs;');
          jobCount = Number(r3.rows[0].c);
        }

        status.databases[`K-10`] = {
          id: 'K-10',
          title: cfg.metadata.title,
          role: cfg.metadata.role,
          connected: true,
          tables,
          domainRegistryCount: registryCount,
          crossDomainDirectoryCount: directoryCount,
          ingestionJobsCount: jobCount,
        };
      } else {
        if (tables.includes('scientific_topics')) {
          const c1 = await client.execute('SELECT COUNT(*) as c FROM scientific_topics;');
          topicCount = Number(c1.rows[0].c);
        }
        if (tables.includes('scientific_concepts')) {
          const c2 = await client.execute('SELECT COUNT(*) as c FROM scientific_concepts;');
          conceptCount = Number(c2.rows[0].c);
        }
        if (tables.includes('large_dataset_references')) {
          const c3 = await client.execute('SELECT COUNT(*) as c FROM large_dataset_references;');
          referenceCount = Number(c3.rows[0].c);
        }

        status.databases[`K-${id}`] = {
          id: `K-${id}`,
          title: cfg.metadata.title,
          role: cfg.metadata.role,
          domainNumber: cfg.metadata.domainNumber,
          discipline: cfg.metadata.discipline,
          connected: true,
          tables,
          topicCount,
          conceptCount,
          referenceCount,
        };
      }
    } catch (err) {
      status.databases[`K-${id}`] = {
        id: `K-${id}`,
        title: cfg.metadata.title,
        connected: false,
        error: err.message,
      };
      status.allConnected = false;
    }
  }

  return status;
}

// ============================================================================
// K-10 Central Coordination Helpers
// ============================================================================

/**
 * Sync domain registry in K-10
 */
export async function syncK10DomainRegistry() {
  const k10Client = getKClient(10);
  const now = new Date().toISOString();

  for (let d = 1; d <= 9; d++) {
    const meta = K_DATABASE_METADATA[d];
    let conceptCount = 0;
    let topicCount = 0;

    try {
      const kdClient = getKClient(d);
      const cRes = await kdClient.execute('SELECT COUNT(*) as c FROM scientific_concepts;');
      conceptCount = Number(cRes.rows[0].c);
      const tRes = await kdClient.execute('SELECT COUNT(*) as t FROM scientific_topics;');
      topicCount = Number(tRes.rows[0].t);
    } catch (e) {
      // Ignored if table not ready yet
    }

    await k10Client.execute({
      sql: `INSERT OR REPLACE INTO domain_registry 
            (domain_number, database_id, domain_name, domain_code, description, primary_entity_types, record_count, topic_count, last_synced_at, connection_status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE');`,
      args: [
        d,
        meta.id,
        meta.title,
        meta.domainCode,
        meta.description,
        JSON.stringify(getDomainEntityTypes(d)),
        conceptCount,
        topicCount,
        now,
      ],
    });
  }

  return { success: true, message: 'K-10 domain registry synced successfully.' };
}

function getDomainEntityTypes(domainNumber) {
  switch (domainNumber) {
    case 1: return ['protein', 'enzyme', 'amino_acid', 'biomolecule', 'metabolic_pathway', 'nucleic_acid'];
    case 2: return ['organelle', 'cell_type', 'membrane_protein', 'cellular_structure', 'cell_cycle_stage'];
    case 3: return ['gene', 'chromosome', 'sequence_variant', 'genetic_disorder', 'inheritance_pattern'];
    case 4: return ['bone', 'muscle', 'organ', 'tissue', 'nerve', 'vessel', 'male_structure', 'female_structure'];
    case 5: return ['physiological_mechanism', 'homeostatic_loop', 'reflex_arc', 'transport_process', 'hormone_action'];
    case 6: return ['germ_layer', 'embryonic_structure', 'developmental_stage', 'organogenesis_process', 'congenital_variation'];
    case 7: return ['immune_cell', 'antibody', 'cytokine', 'pathogen', 'histopathological_lesion', 'disease_mechanism'];
    case 8: return ['drug_class', 'pharmacological_agent', 'receptor_target', 'adme_mechanism', 'toxicological_effect'];
    case 9: return ['fossil_hominin', 'evolutionary_adaptation', 'population_marker', 'ecological_factor'];
    default: return ['scientific_entity'];
  }
}

/**
 * Coordinate cross-domain lookups using K-10 directory
 */
export async function lookupEntitiesInK10(searchTerm) {
  const k10Client = getKClient(10);
  const normalized = (searchTerm || '').toLowerCase().trim();

  const res = await k10Client.execute({
    sql: `SELECT * FROM cross_domain_entity_directory 
          WHERE entity_name LIKE ? OR synonyms LIKE ? 
          LIMIT 10;`,
    args: [`%${normalized}%`, `%${normalized}%`],
  });

  return res.rows.map(r => ({
    directoryId: r.directory_id,
    entityName: r.entity_name,
    canonicalName: r.canonical_name,
    primaryDomain: r.primary_domain,
    primaryDatabase: `K-${r.primary_domain}`,
    relatedDomains: JSON.parse(r.related_domains || '[]'),
    relatedDatabases: JSON.parse(r.related_domains || '[]').map(d => `K-${d}`),
    primaryRecordId: r.primary_record_id,
    topicHint: r.topic_hint,
  }));
}

const SCIENTIFIC_STOPWORDS = new Set([
  'what', 'is', 'are', 'was', 'were', 'been', 'being', 'explain', 'tell', 'me',
  'how', 'do', 'does', 'did', 'why', 'can', 'could', 'you', 'give', 'describe',
  'difference', 'differences', 'between', 'compare', 'comparing', 'comparison',
  'step', 'steps', 'by', 'concept', 'using', 'use', 'simple', 'simpler',
  'analogy', 'analogies', 'more', 'advanced', 'scientific', 'explanation',
  'diagram', 'diagrams', 'when', 'the', 'a', 'an', 'and', 'or', 'but', 'nor',
  'to', 'in', 'on', 'at', 'of', 'for', 'with', 'about', 'from', 'into',
  'this', 'that', 'these', 'those', 'please', 'show', 'detail', 'details',
  'relate', 'relates', 'relation', 'relationship', 'work', 'works', 'function',
  'important', 'importance', 'role', 'action'
]);

/**
 * Extract prioritized scientific keywords and candidate entity phrases from a query
 */
export function extractScientificQueryTerms(query) {
  if (!query || typeof query !== 'string') return [];
  const clean = query.toLowerCase().replace(/['"?!.,;:()\[\]{}]/g, ' ').trim();
  const rawTokens = clean.split(/\s+/).filter(Boolean);

  const keywords = [];
  // 1. Check for key known biological terms / acronyms (even if short like ATP, DNA, RNA)
  const knownShortTerms = ['atp', 'dna', 'rna', 'adp', 'amp', 'nad', 'fad', 'gtp', 'p53', 'tim', 'cox', 'rb1'];
  for (const t of rawTokens) {
    if (knownShortTerms.includes(t)) {
      keywords.push(t);
    }
  }

  // 2. Filter non-stopwords >= 3 chars
  for (const t of rawTokens) {
    if (!SCIENTIFIC_STOPWORDS.has(t) && t.length >= 3 && !keywords.includes(t)) {
      keywords.push(t);
    }
  }

  // 3. Extract biological bigrams
  for (let i = 0; i < rawTokens.length - 1; i++) {
    const w1 = rawTokens[i];
    const w2 = rawTokens[i + 1];
    if (!SCIENTIFIC_STOPWORDS.has(w1) && !SCIENTIFIC_STOPWORDS.has(w2)) {
      const bigram = `${w1} ${w2}`;
      if (!keywords.includes(bigram)) {
        keywords.unshift(bigram); // prioritize compound phrases
      }
    }
  }

  return keywords;
}

/**
 * Search scientific knowledge across K-1 through K-9 using K-10 coordination
 */
export async function queryScientificKnowledge({ query, domainNumber, limit = 5 }) {
  const normalizedQuery = (query || '').toLowerCase().trim();
  if (!normalizedQuery) return [];

  // 1. Extract genuine scientific terms
  const searchTerms = extractScientificQueryTerms(normalizedQuery);
  if (searchTerms.length === 0) {
    // Fallback if every word was a stopword
    searchTerms.push(normalizedQuery.slice(0, 20));
  }

  // 2. Check K-10 directory first for cross-domain resolution
  let targetDomains = [];
  if (domainNumber && domainNumber >= 1 && domainNumber <= 9) {
    targetDomains = [Number(domainNumber)];
  } else {
    try {
      for (const term of searchTerms) {
        const k10Matches = await lookupEntitiesInK10(term);
        if (k10Matches.length > 0) {
          const top = k10Matches[0];
          targetDomains.push(top.primaryDomain);
          if (Array.isArray(top.relatedDomains)) {
            targetDomains.push(...top.relatedDomains.slice(0, 2));
          }
        }
      }
    } catch (e) {
      // Fallback
    }
  }

  // Remove duplicates and default to domain 1 (Biochemistry) + other domains
  targetDomains = [...new Set(targetDomains)];
  if (targetDomains.length === 0) {
    targetDomains = [1, 2, 3, 5, 7]; // Prioritize Biochem, Cell Bio, Genetics, Physiology, Immunology
  }

  const resultsMap = new Map(); // concept_id -> record with score

  for (const domain of targetDomains) {
    if (domain < 1 || domain > 9) continue;
    try {
      const client = getKClient(domain);

      // Search across each extracted scientific term
      for (const term of searchTerms.slice(0, 4)) {
        const exact = term.trim();
        const paramLike = `%${exact}%`;

        const sql = `
          SELECT c.concept_id, c.name, c.scientific_name, c.definition, c.detailed_explanation, 
                 c.mechanisms, c.structural_data, c.anatomical_sex_distinction, c.clinical_or_educational_notes, 
                 c.external_identifiers, c.sources, c.keywords, t.title as topic_title, t.subtopic, t.category
          FROM scientific_concepts c
          JOIN scientific_topics t ON c.topic_id = t.topic_id
          WHERE LOWER(c.name) LIKE ? 
             OR LOWER(c.keywords) LIKE ? 
             OR LOWER(c.definition) LIKE ?
             OR LOWER(c.detailed_explanation) LIKE ?
          ORDER BY 
            (CASE 
              WHEN LOWER(c.name) = LOWER(?) THEN 10
              WHEN LOWER(c.name) LIKE LOWER(?) THEN 8
              WHEN LOWER(c.keywords) LIKE LOWER(?) THEN 6
              ELSE 3 
            END) DESC
          LIMIT ?;
        `;

        const res = await client.execute({
          sql,
          args: [paramLike, paramLike, paramLike, paramLike, exact, `${exact}%`, paramLike, limit],
        });

        for (const row of res.rows) {
          let score = 1;
          const lowerName = (row.name || '').toLowerCase();
          const lowerKw = (row.keywords || '').toLowerCase();

          if (lowerName === exact) score += 15;
          else if (lowerName.includes(exact)) score += 8;
          if (lowerKw.includes(exact)) score += 5;
          if (normalizedQuery.includes(lowerName)) score += 10;

          if (resultsMap.has(row.concept_id)) {
            resultsMap.get(row.concept_id).score += score;
            continue;
          }

          let mechanisms = [];
          let sources = [];
          let keywords = [];
          let externalIds = {};
          let structuralData = null;

          try { mechanisms = JSON.parse(row.mechanisms || '[]'); } catch (e) {}
          try { sources = JSON.parse(row.sources || '[]'); } catch (e) {}
          try { keywords = JSON.parse(row.keywords || '[]'); } catch (e) {}
          try { externalIds = JSON.parse(row.external_identifiers || '{}'); } catch (e) {}
          try { structuralData = JSON.parse(row.structural_data || 'null'); } catch (e) {}

          resultsMap.set(row.concept_id, {
            score,
            sourceDb: `K-${domain}`,
            domainNumber: domain,
            domainName: K_DATABASE_METADATA[domain]?.title || `Domain ${domain}`,
            conceptId: row.concept_id,
            name: row.name,
            scientificName: row.scientific_name,
            definition: row.definition,
            detailedExplanation: row.detailed_explanation,
            mechanisms,
            structuralData,
            sexDistinction: row.anatomical_sex_distinction,
            clinicalOrEducationalNotes: row.clinical_or_educational_notes,
            externalIdentifiers: externalIds,
            sources,
            keywords,
            topicTitle: row.topic_title,
            subtopic: row.subtopic,
            category: row.category,
            evidenceRecords: [],
          });
        }
      }

      // Check scientific_evidence_records if results are sparse
      if (resultsMap.size < limit) {
        for (const term of searchTerms.slice(0, 2)) {
          const paramLike = `%${term}%`;
          try {
            const evRes = await client.execute({
              sql: `SELECT evidence_id, topic_id, entity_name, evidence_type, data_payload, source_repository, accession_id, citation 
                    FROM scientific_evidence_records 
                    WHERE LOWER(entity_name) LIKE ? OR LOWER(data_payload) LIKE ? 
                    LIMIT 3;`,
              args: [paramLike, paramLike],
            });

            for (const ev of evRes.rows) {
              const matchedConcept = Array.from(resultsMap.values()).find(c => 
                c.name.toLowerCase().includes(ev.entity_name.toLowerCase()) || 
                ev.entity_name.toLowerCase().includes(c.name.toLowerCase())
              );

              if (matchedConcept) {
                matchedConcept.evidenceRecords.push({
                  evidenceId: ev.evidence_id,
                  type: ev.evidence_type,
                  repository: ev.source_repository,
                  accessionId: ev.accession_id,
                  citation: ev.citation,
                  payload: ev.data_payload,
                });
                matchedConcept.score += 5;
              }
            }
          } catch (e) {
            // Ignored if table not populated
          }
        }
      }
    } catch (err) {
      console.warn(`[K-${domain}] Search note:`, err.message);
    }
  }

  // Sort by score descending and return top matches
  const sorted = Array.from(resultsMap.values()).sort((a, b) => b.score - a.score);
  return sorted.slice(0, limit);
}

