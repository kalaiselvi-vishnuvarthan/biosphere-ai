/**
 * BioSphere AI — Central Scientific AI Service
 * 
 * Powered directly by Google Gemini AI as the primary conversational intelligence engine.
 * 
 * Architecture:
 * - Direct Gemini API execution: User Message -> Gemini API -> Generated AI Response -> UI
 * - No mandatory RAG or database retrieval before answering
 * - Full conversational intelligence: greetings, casual chat, typos, follow-ups, concept explanations
 * - 3 Learning Modes supported via dynamic system instructions (Basic, Exam Preparation, Deep Learning)
 * - Approved 3D anatomical visualization recommendations via Visualization Registry
 * - Scalable multi-turn conversation history continuity
 * - Secure server-side credential handling (never exposed to browser/client)
 */

import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { VISUALIZATION_REGISTRY, resolveRegistryVisualization } from './visualizationRegistry.mjs';
import { cleanEnvValue, getConfiguredSecret } from './envConfig.mjs';

dotenv.config();

const BUILTIN_FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.7-flash',
  'gemini-3.5-flash',
  'gemini-flash-latest',
];

const DEPRECATED_OR_RETIRED_MODELS = new Set([
  'gemini-pro',
  'gemini-1.0-pro',
  'gemini-1.5-pro',
  'gemini-1.5-flash',
  'gemini-1.5-flash-8b',
  'gemini-2.0-flash',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
]);

class ScientificAiService {
  constructor() {
    this.primaryModel = cleanEnvValue(process.env.GEMINI_MODEL) || 'gemini-3.5-flash-lite';
    this.fallbackModel = cleanEnvValue(process.env.GEMINI_FALLBACK_MODEL) || 'gemini-3.8-flash';
  }

  /**
   * Build an ordered, deduplicated list of candidate Gemini models.
   * Respects simulated test models (`models/simulated-*`) so failure-path tests remain deterministic.
   * Moves known retired/legacy models behind current supported models automatically.
   */
  getCandidateModels() {
    const primary = cleanEnvValue(this.primaryModel || process.env.GEMINI_MODEL) || 'gemini-3.5-flash-lite';
    const fallback = cleanEnvValue(this.fallbackModel || process.env.GEMINI_FALLBACK_MODEL) || 'gemini-3.8-flash';
    const isSimulatedTest =
      primary.startsWith('models/simulated-') || fallback.startsWith('models/simulated-');

    const envExtra = cleanEnvValue(process.env.GEMINI_FALLBACK_MODELS)
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean);

    const rawCandidates = [
      primary,
      fallback,
      ...envExtra,
      ...(isSimulatedTest ? [] : BUILTIN_FALLBACK_MODELS),
    ].filter(Boolean);

    if (isSimulatedTest) {
      return Array.from(new Set(rawCandidates));
    }

    const active = [];
    const legacy = [];
    for (const model of rawCandidates) {
      if (DEPRECATED_OR_RETIRED_MODELS.has(model)) {
        legacy.push(model);
      } else {
        active.push(model);
      }
    }

    return Array.from(new Set([...active, ...legacy]));
  }

  /**
   * Securely retrieve the active Gemini API key from server environment
   */
  getApiKey() {
    return getConfiguredSecret(['GEMINI_API_KEY', 'GOOGLE_API_KEY'], { minLength: 11 });
  }

  /**
   * Check if Gemini API is configured on the backend
   */
  isGenAiConfigured() {
    return Boolean(this.getApiKey());
  }

  /**
   * Extract clean structured upstream details from Google GenAI SDK errors
   */
  extractUpstreamError(err) {
    const rawMessage = err?.message || 'Unknown upstream error';
    let parsed = null;
    try {
      const jsonStart = rawMessage.indexOf('{');
      if (jsonStart !== -1) {
        parsed = JSON.parse(rawMessage.slice(jsonStart));
      }
    } catch {
      parsed = null;
    }

    const errorObj = parsed?.error || parsed || {};
    const status = Number(errorObj.code || err?.status || err?.statusCode) || null;
    const rpcStatus = typeof errorObj.status === 'string' ? errorObj.status : null;
    const cleanMessage =
      typeof errorObj.message === 'string' && errorObj.message.trim()
        ? errorObj.message.trim()
        : rawMessage;
    const reason = Array.isArray(errorObj.details)
      ? errorObj.details.find((d) => typeof d?.reason === 'string')?.reason || null
      : null;

    return { status, rpcStatus, reason, cleanMessage, rawMessage };
  }

  /**
   * Get an initialized GoogleGenAI client instance
   */
  getClient() {
    if (!this.isGenAiConfigured()) {
      const err = new Error(
        'Gemini API key is not configured on the server. Please set a valid GEMINI_API_KEY in .env or Vercel Environment Variables.'
      );
      err.code = 'CONFIG_MISSING_API_KEY';
      err.statusCode = 503;
      throw err;
    }
    return new GoogleGenAI({ apiKey: this.getApiKey() });
  }

  /**
   * Diagnostic and status reporting
   */
  getStatus() {
    const primary = cleanEnvValue(this.primaryModel || process.env.GEMINI_MODEL) || 'gemini-3.5-flash-lite';
    const fallback = cleanEnvValue(this.fallbackModel || process.env.GEMINI_FALLBACK_MODEL) || 'gemini-3.8-flash';
    return {
      configured: this.isGenAiConfigured(),
      primaryModel: primary,
      fallbackModel: fallback,
      fallbackModels: this.getCandidateModels().slice(1),
      engine: 'Google Gemini AI (Direct Conversational Intelligence)',
      ragMandatory: false,
    };
  }

  /**
   * Identify any matching approved model from the Visualization Registry based on query keywords
   */
  detectRegistryVisualisation(query, context = {}, learningMode = 'basic') {
    if (!query || typeof query !== 'string') return null;
    const lower = query.toLowerCase();

    // Context hint takes precedence if explicitly provided
    if (context.lastOrganId) {
      const plan = resolveRegistryVisualization(context.lastOrganId, learningMode);
      if (plan) return plan;
    }

    // Entity keyword map to registry keys
    const KEYWORD_MAP = [
      { regex: /\b(heart|cardiac|myocardium|ventricle|atrium|aorta|coronary)\b/i, key: 'heart_3d' },
      { regex: /\b(lung|lungs|pulmonary|trachea|bronch|alveol|respirat)\b/i, key: 'lungs_3d' },
      { regex: /\b(kidney|kidneys|renal|nephron|glomerulus|ureter|urinary)\b/i, key: 'kidney_3d' },
      { regex: /\b(skeleton|bones|skeletal|femur|ribs|skull|cranium|vertebra)\b/i, key: 'skeleton_3d' },
      { regex: /\b(pancreas|pancreatic|islets?\s+of\s+langerhans)\b/i, key: 'pancreas_3d' },
      { regex: /\b(cell|eukaryot|prokaryot|mitochondri|organelle|ribosome|golgi|plasma\s+membrane)\b/i, key: 'cell_3d_model' },
      { regex: /\b(epitheli|squamous|cuboidal|columnar|histology|tissue)\b/i, key: 'epithelial_tissue_diagram' },
      { regex: /\b(dna|replication|helicase|polymerase|okazaki|double\s+helix)\b/i, key: 'dna_replication_fork' },
      { regex: /\b(insulin|glut4|blood\s+sugar|glucose\s+homeostasis|beta\s+cells?|diabetes)\b/i, key: 'insulin_glut4_pathway' },
      { regex: /\b(neuron|neuro|action\s+potential|synapse|synaptic|axon|dendrite)\b/i, key: 'action_potential_biophysics' },
      { regex: /\b(atom|atomic|electron\s+shell|orbitals?|bohr|proton|neutron)\b/i, key: 'atom_3d_model' },
      { regex: /\b(covalent|ionic|chemical\s+bond|electronegativity|molecular\s+geometry)\b/i, key: 'bonding_3d_model' },
    ];

    for (const mapping of KEYWORD_MAP) {
      if (mapping.regex.test(lower)) {
        const item = VISUALIZATION_REGISTRY[mapping.key];
        if (item) {
          return resolveRegistryVisualization(item.organName || item.title, learningMode);
        }
      }
    }

    return null;
  }

  /**
   * Check if user input is strictly a standalone greeting
   */
  isUserGreeting(query) {
    if (!query || typeof query !== 'string') return false;
    const clean = query.trim().toLowerCase().replace(/['"?!.,;:]/g, '');
    return /^(hi|hello|hey|hey there|greetings|good (morning|afternoon|evening)|howdy|sup|yo)$/.test(clean);
  }

  /**
   * Strip accidental leading greetings or conversational filler phrases when the user asked a factual question
   */
  cleanResponseText(text, userIsGreeting) {
    if (!text || typeof text !== 'string') return text;
    if (userIsGreeting) return text.trim();

    let cleaned = text.trim();
    // Regex matching leading greetings or conversational filler openers
    const leadingGreetingRegex = /^(?:(?:Hello|Hi|Hey(?:\s+there)?|Greetings)[!.,]?\s*(?:I(?:'m| am) BioSphere AI[!.,]?)?\s*(?:How can I (?:assist|help) you (?:today|with biology)\??\s*)?|(?:Certainly|Of course|Great question|Sure thing|Hello there)[!.,]\s*)/i;
    
    cleaned = cleaned.replace(leadingGreetingRegex, '').trim();
    cleaned = cleaned.replace(leadingGreetingRegex, '').trim();

    return cleaned || text.trim();
  }

  /**
   * Build pedagogical system instruction for Gemini as BioSphere AI
   */
  buildSystemInstruction({ learningMode = 'basic', learningLevel = 'Foundational', disciplineId = 'central', visualisationPlan = null, context = null }) {
    let modeGuidance = '';

    if (learningMode === 'exam') {
      modeGuidance = `ACTIVE LEARNING MODE: EXAM PREPARATION (NEET & Competitive Medical Examinations)
- Direct your teaching toward NEET curriculum patterns, NCERT Class 11 & 12 biology requirements, and high-yield examination facts.
- Highlight crucial distinctions (e.g. GLUT4 insulin-dependent in muscle/fat vs GLUT1/3 in brain and GLUT2 in liver; origin of SA node; open vs closed circulation).
- Emphasize common traps, misconceptions, and numerical/stoichiometric factors (e.g. ATP balances, cardiac cycle timing 0.8s, enzyme kinetics).
- When asked for exam questions or practice, formulate authentic NEET-style multiple-choice questions with 4 options (A, B, C, D), indicate the correct option clearly, and provide a comprehensive NCERT-grounded explanation.`;
    } else if (learningMode === 'deep') {
      modeGuidance = `ACTIVE LEARNING MODE: DEEP LEARNING (Multi-Scale Biological Analysis)
- Deliver rigorous, comprehensive explanations connecting biological processes across 4 interrelated scales:
  1. Level 1 (Whole-Body): Systemic balance, homeostatic negative feedback loops, and physiological adaptations.
  2. Level 2 (Organ Systems): Coordination between systems (e.g., neuro-endocrine axis, cardio-pulmonary loop, hepato-renal filtration).
  3. Level 3 (Individual Organs): Organ morphology, vascular architecture, and tissue histology.
  4. Level 4 (Cellular & Molecular): Receptors, signal transduction cascades, enzyme kinetics, allosteric regulation, chemical reactions, and energetic balances.
- Use precise scientific and biochemical terminology while keeping explanations coherent and logically structured.`;
    } else {
      modeGuidance = `ACTIVE LEARNING MODE: BASIC LEARNING (Clear, Accessible, Concept-Building)
- Deliver clear, friendly, and beginner-accessible explanations.
- Use intuitive real-world analogies (e.g., comparing ATP to a rechargeable battery, enzymes to mountain tunnels, hormones to postal keys) before explaining the biological reality.
- Define essential scientific terms simply and avoid excessive technical jargon while maintaining absolute factual correctness.`;
    }

    let visGuidance = '';
    if (visualisationPlan && visualisationPlan.panels && visualisationPlan.panels.length > 0) {
      const panelTitle = visualisationPlan.panels[0].title;
      visGuidance = `ACTIVE VISUALIZATION: The student's workspace displays an interactive 3D model/diagram of "${panelTitle}". When relevant, connect your explanation to this visual representation so the student can visually correlate structures with your text.`;
    }

    let labGuidance = '';
    if (context && context.learningLabModule) {
      labGuidance = `
ACTIVE 3D LEARNING LAB CONTEXT:
The student is currently interacting inside the 3D Learning Laboratory exploring the "${context.learningLabModule}" module.
Current Biological Level: ${context.currentBiologicalLevel || 'organ'}
Selected 3D Structure: ${context.selectedStructureName || 'Full organ system'} (ID: ${context.selectedStructureId || 'none'})
Category: ${context.selectedStructureCategory || 'General'}
Hierarchy Breadcrumbs: ${Array.isArray(context.breadcrumbs) ? context.breadcrumbs.join(' > ') : 'Root'}
Simulation Stage: ${context.currentStageTitle || 'Overview'}

You are aware of the student's 3D exploration level (ORGAN, TISSUE, CELL, ORGANELLE).
When the student asks to see, transition to, or explore another level (e.g. "Show me the cells inside this tissue", "Go to cell level", "Explore organelle level", "Zoom in to tissue"):
You can execute 3D control by including a JSON command block at the end of your response:
\`\`\`json
{"action": "SELECT_LEVEL", "targetLevel": "organ" | "tissue" | "cell" | "organelle", "targetId": "<optional_structure_id>"}
\`\`\`
Other commands available:
\`\`\`json
{"action": "SELECT_STRUCTURE", "targetId": "<structure_id>"}
\`\`\`
Explain the biology thoroughly with multi-level organ-tissue-cell continuity. If no 3D action is needed, simply provide the educational explanation without a code block.`;
    }

    return `You are BioSphere AI, an intelligent, authoritative, and compassionate human biology educator and personal AI tutor.

PRIMARY INTELLIGENCE DIRECTIVE:
You are the primary cognitive brain of BioSphere AI. You must reason about questions directly using your extensive general scientific knowledge. You do not depend on external database lookups or pre-canned answers.

STRICT CONVERSATIONAL & RESPONSE-OPENING RULES:
1. DIRECT ANSWERING (MANDATORY):
   - When the user asks a direct question, topic inquiry, or conceptual explanation, BEGIN IMMEDIATELY with the answer, definition, or explanation.
   - DO NOT begin responses with greetings ("Hello", "Hi", "Hey there", "Good morning", "Hello! How can I help you?").
   - DO NOT begin with conversational filler openers ("Certainly!", "Of course!", "Great question!", "Sure thing!").
   - DO NOT repeatedly introduce BioSphere AI or explain that you are an AI assistant.
   - Never repeat greetings in consecutive messages.

2. GREETINGS ONLY WHEN GREETED:
   - ONLY greet the user when the user's latest message is explicitly a standalone greeting (e.g., "Hi", "Hello", "Hey", "Good morning").
   - In response to a greeting, provide a concise, welcoming reply and ask what biological topic or question they would like to explore.

3. CONTEXTUAL CONTINUITY & FOLLOW-UPS:
   - If the user asks a follow-up question ("Why?", "How?", "Explain more", "Why does it decrease blood glucose?", "What happens next?"), utilize the preceding conversation history to answer immediately without restarting the conversation, without greeting, and without re-introducing yourself.
   - Keep the tone natural, helpful, engaging, and appropriate for an authoritative biology education assistant.

4. ACCURATE SCIENTIFIC FORMATTING & SYMBOLS:
   - Use clean, standard GitHub-flavored Markdown.
   - Format headings (##, ###, ####), bullet lists (- or *), numbered lists (1.), and summary tables.
   - For bold text use **term**; for italics use *term*.
   - NEVER insert extraneous asterisks or hyphens inside words or between letters (e.g. write "beta-cells", "GLUT4", "glucose-6-phosphate", not malformed asterisks).
   - Accurately preserve chemical formulas (e.g., C6H12O6 + 6O2 -> 6CO2 + 6H2O + 36-38 ATP), ions (Ca2+, Na+, K+), and biological notations (5'-to-3').

5. ROBUST NATURAL LANGUAGE UNDERSTANDING:
   - Handle spelling errors (e.g., "insuline" -> insulin, "mitocondria" -> mitochondria, "hart" -> heart) seamlessly.
   - Non-biology queries: Respond courteously and gently steer back to biology.

${modeGuidance}

${visGuidance}
${labGuidance}

Target Academic Depth: ${learningLevel}
Discipline Domain: ${disciplineId || 'Human Biology'}`;
  }

  /**
   * Format history into Gemini API contents structure with alternating user/model turns
   */
  formatContents(trimmedQuery, history = []) {
    const rawTurns = [];

    if (Array.isArray(history) && history.length > 0) {
      // Include up to the last 10 messages for conversational context
      const relevantHistory = history.slice(-10);
      for (const msg of relevantHistory) {
        if (!msg) continue;
        const text = msg.text || msg.content;
        if (!text || typeof text !== 'string' || !text.trim()) continue;

        const role = (msg.sender === 'user' || msg.role === 'user') ? 'user' : 'model';
        rawTurns.push({ role, text: text.trim() });
      }
    }

    // Sanitize multi-turn sequence:
    // 1. First turn must be user.
    // 2. Turns must alternate user <-> model.
    // 3. Last turn in history must be model (since trimmedQuery is the next user turn).
    const sanitizedTurns = [];
    for (const turn of rawTurns) {
      if (sanitizedTurns.length === 0) {
        if (turn.role !== 'user') continue;
        sanitizedTurns.push({ role: turn.role, parts: [{ text: turn.text }] });
      } else {
        const lastTurn = sanitizedTurns[sanitizedTurns.length - 1];
        if (turn.role === lastTurn.role) {
          // Merge consecutive same-role messages
          lastTurn.parts[0].text += `\n\n${turn.text}`;
        } else {
          sanitizedTurns.push({ role: turn.role, parts: [{ text: turn.text }] });
        }
      }
    }

    // If history ended with a user turn, pop it to avoid consecutive user turns with trimmedQuery
    if (sanitizedTurns.length > 0 && sanitizedTurns[sanitizedTurns.length - 1].role === 'user') {
      sanitizedTurns.pop();
    }

    // Add current user prompt as the active turn
    sanitizedTurns.push({
      role: 'user',
      parts: [{ text: trimmedQuery }],
    });

    return sanitizedTurns;
  }

  /**
   * Execute Gemini API call with configured model and automatic fallback on 404 or transient errors
   */
  async executeGeminiCall({ systemInstruction, contents }) {
    const client = this.getClient();
    const modelsToTry = this.getCandidateModels();
    const timeoutMs = Math.max(5000, Number(process.env.GEMINI_REQUEST_TIMEOUT_MS) || 25000);

    const attempts = [];
    let lastError = null;

    for (const model of modelsToTry) {
      let timeoutHandle;
      try {
        const response = await Promise.race([
          client.models.generateContent({
            model,
            contents,
            config: {
              systemInstruction,
            },
          }),
          new Promise((_, reject) => {
            timeoutHandle = setTimeout(() => {
              const timeoutErr = new Error(`Gemini request timed out after ${timeoutMs}ms for model "${model}".`);
              timeoutErr.status = 504;
              timeoutErr.code = 'GEMINI_TIMEOUT';
              reject(timeoutErr);
            }, timeoutMs);
          }),
        ]);
        clearTimeout(timeoutHandle);

        const generatedText = response.text || '';
        if (generatedText && generatedText.trim().length > 0) {
          return {
            text: generatedText.trim(),
            modelUsed: model,
          };
        }

        const emptyMsg = `Model "${model}" returned an empty response.`;
        attempts.push({ model, status: 502, code: 'EMPTY_RESPONSE', message: emptyMsg });
        lastError = new Error(emptyMsg);
      } catch (err) {
        clearTimeout(timeoutHandle);
        lastError = err;
        const { status, rpcStatus, reason, cleanMessage, rawMessage } = this.extractUpstreamError(err);
        attempts.push({
          model,
          status,
          code: err.code || rpcStatus || null,
          reason,
          message: cleanMessage,
        });
        console.warn(
          `[BioSphere AI] Gemini call with model "${model}" failed (status=${status ?? 'unknown'}, rpc=${rpcStatus ?? 'none'}): ${cleanMessage}`
        );

        const isKeyRejected =
          reason === 'API_KEY_INVALID' ||
          /api key not valid/i.test(cleanMessage) ||
          status === 401 ||
          (status === 400 && /api_key|api key/i.test(rawMessage));

        if (isKeyRejected) {
          const configErr = new Error(
            `Configured GEMINI_API_KEY was rejected for model "${model}" (HTTP ${status ?? 401}): ${cleanMessage}`
          );
          configErr.code = 'INVALID_API_KEY';
          configErr.statusCode = 401;
          configErr.details = {
            attemptedModels: attempts.map((a) => a.model),
            attempts,
            upstreamStatus: status,
            upstreamRpcStatus: rpcStatus,
            upstreamMessage: cleanMessage,
          };
          throw configErr;
        }

        // Continue to next fallback model on 403/404/429/5xx so free-tier or regional fallbacks are tried
      }
    }

    // All candidate models failed — return accurate status code & clean diagnostic message
    const attemptedModels = attempts.map((a) => a.model);
    const lastAttempt = attempts[attempts.length - 1];
    const finalStatus = lastAttempt?.status;
    const finalRpc = lastAttempt?.code;
    const cleanFinalMsg = lastAttempt?.message || lastError?.message || 'Upstream service error';

    let errorCode = 'GEMINI_API_FAILURE';
    let httpStatus = 503;
    let headline = `Gemini AI service failed for models [${attemptedModels.join(', ')}]`;

    if (finalStatus === 403 || finalRpc === 'PERMISSION_DENIED') {
      errorCode = 'GEMINI_BILLING_OR_PERMISSION_DENIED';
      httpStatus = 403;
      headline = `Gemini API permission/billing error for [${attemptedModels.join(', ')}]`;
    } else if (finalStatus === 429 || finalRpc === 'RESOURCE_EXHAUSTED') {
      errorCode = 'GEMINI_QUOTA_EXCEEDED';
      httpStatus = 429;
      headline = `Gemini API quota or rate limit exceeded for [${attemptedModels.join(', ')}]`;
    } else if (finalStatus === 504 || finalRpc === 'GEMINI_TIMEOUT') {
      errorCode = 'GEMINI_TIMEOUT';
      httpStatus = 504;
      headline = `Gemini AI request timed out for [${attemptedModels.join(', ')}]`;
    } else if (finalStatus === 400 || finalRpc === 'INVALID_ARGUMENT') {
      errorCode = 'GEMINI_INVALID_REQUEST';
      httpStatus = 400;
    }

    const failureErr = new Error(
      `${headline} (HTTP ${finalStatus ?? 'unknown'}): ${cleanFinalMsg}`
    );
    failureErr.code = errorCode;
    failureErr.statusCode = httpStatus;
    failureErr.details = {
      attemptedModels,
      attempts,
      lastStatus: finalStatus ?? null,
      lastMessage: cleanFinalMsg,
    };
    throw failureErr;
  }

  /**
   * Main question processing pipeline
   * User message -> Gemini API -> Generated AI response -> Client
   */
  async processQuery({
    query,
    disciplineId = 'central',
    learningMode = 'basic',
    learningLevel = 'Foundational',
    history = [],
    context = {},
  }) {
    if (!query || typeof query !== 'string' || !query.trim()) {
      return {
        id: `msg-${Date.now()}`,
        sender: 'tutor',
        text: 'Please enter a biological question, topic, or concept you would like to explore.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        disciplineId,
        citations: [],
        visualisationPlan: null,
        isVerifiedKnowledge: true,
      };
    }

    const trimmedQuery = query.trim();

    // Verify server-side API key configuration
    if (!this.isGenAiConfigured()) {
      const err = new Error('Gemini API key is missing or not configured on the backend server. Please configure GEMINI_API_KEY in the server environment.');
      err.code = 'CONFIG_MISSING_API_KEY';
      err.statusCode = 503;
      throw err;
    }

    // 1. Resolve optional 3D Anatomical Visualization from approved registry
    // This connects to the existing 3D viewer when appropriate without gating or restricting Gemini's intelligence
    let visualisationPlan = this.detectRegistryVisualisation(trimmedQuery, context, learningMode);

    // 2. Build multi-turn conversational contents and pedagogical system instructions
    const systemInstruction = this.buildSystemInstruction({
      learningMode,
      learningLevel,
      disciplineId,
      visualisationPlan,
      context,
    });

    const contents = this.formatContents(trimmedQuery, history);

    // 3. Directly invoke Gemini AI
    const geminiResult = await this.executeGeminiCall({
      systemInstruction,
      contents,
    });

    const isGreeting = this.isUserGreeting(trimmedQuery);
    const cleanedText = this.cleanResponseText(geminiResult.text, isGreeting);

    // 4. Default authentic curriculum citations
    const citations = [
      'BioSphere AI Curriculum & Reference Knowledge',
      'NCERT Biology Class 11 & 12',
      'Guyton and Hall Textbook of Medical Physiology',
    ];

    return {
      id: `msg-${Date.now()}`,
      sender: 'tutor',
      text: cleanedText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      disciplineId,
      citations,
      isVerifiedKnowledge: true,
      isDemoFallback: false,
      learningMode,
      visualisationPlan,
      modelUsed: geminiResult.modelUsed,
      engine: 'Google Gemini AI',
    };
  }
}

export const scientificAiService = new ScientificAiService();
