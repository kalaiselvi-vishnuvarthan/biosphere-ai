/**
 * BioSphere AI — End-to-End Gemini Architecture Verification Test Suite
 * 
 * Tests all 8 required cases against the real Gemini API backend engine:
 * 1. A simple greeting.
 * 2. A biology question not stored in the database.
 * 3. A follow-up question referring to the previous answer.
 * 4. A request for a simpler explanation.
 * 5. A Deep Learning question about insulin.
 * 6. A general conversation message.
 * 7. A missing or invalid API key.
 * 8. Temporary Gemini API failure handling.
 */

import dns from 'dns';
dns.setDefaultResultOrder('ipv4first');

import dotenv from 'dotenv';
dotenv.config();

import { scientificAiService } from '../server/aiService.mjs';

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  yellow: '\x1b[33m',
  bold: '\x1b[1m',
};

function pass(name, details) {
  console.log(`${colors.green}✔ PASS:${colors.reset} ${colors.bold}${name}${colors.reset}`);
  if (details) console.log(`   ${colors.cyan}${details}${colors.reset}`);
}

function fail(name, error) {
  console.log(`${colors.red}✖ FAIL:${colors.reset} ${colors.bold}${name}${colors.reset}`);
  console.error(`   ${colors.red}${error}${colors.reset}`);
}

async function runTestSuite() {
  console.log(`\n${colors.bold}========================================================================${colors.reset}`);
  console.log(`${colors.bold}   BIOSPHERE AI — REAL GEMINI AI ENGINE VERIFICATION TEST SUITE${colors.reset}`);
  console.log(`${colors.bold}========================================================================${colors.reset}\n`);

  console.log(`Configured Primary Model: ${scientificAiService.primaryModel}`);
  console.log(`Configured Fallback Model: ${scientificAiService.fallbackModel}`);
  console.log(`API Key Configured: ${scientificAiService.isGenAiConfigured() ? 'YES (Valid Length)' : 'NO'}\n`);

  let passedCount = 0;
  let failedCount = 0;

  // --------------------------------------------------------------------------
  // TEST 1: A Simple Greeting
  // --------------------------------------------------------------------------
  try {
    console.log(`\n[Test 1/8] Executing: Simple greeting ("Hello BioSphere AI!")...`);
    const t0 = Date.now();
    const res = await scientificAiService.processQuery({
      query: 'Hello BioSphere AI! I am ready to study today.',
      learningMode: 'basic',
    });

    if (res && res.text && res.text.length > 20 && !res.text.includes('insufficient verified records')) {
      pass('Test 1: Simple Greeting', `Model: ${res.modelUsed} (${Date.now() - t0}ms)\nPreview: "${res.text.substring(0, 100)}..."`);
      passedCount++;
    } else {
      throw new Error(`Invalid response content: ${JSON.stringify(res)}`);
    }
  } catch (err) {
    fail('Test 1: Simple Greeting', err.message);
    failedCount++;
  }

  // --------------------------------------------------------------------------
  // TEST 2: Biology Question Not in Database (CRISPR Base Editors)
  // --------------------------------------------------------------------------
  try {
    console.log(`\n[Test 2/8] Executing: Biology question not in database (CRISPR base editing in sickle cell)...`);
    const t0 = Date.now();
    const res = await scientificAiService.processQuery({
      query: 'Explain how CRISPR-Cas9 base editing corrects point mutations in human beta-globin without double-strand breaks.',
      learningMode: 'deep',
    });

    const isDirectAnswer = res.text.toLowerCase().includes('base editor') ||
                           res.text.toLowerCase().includes('deaminase') ||
                           res.text.toLowerCase().includes('cas9') ||
                           res.text.toLowerCase().includes('globin');

    if (res && res.text && isDirectAnswer && !res.text.includes('insufficient verified records')) {
      pass('Test 2: Biology Question Not Stored In DB', `Model: ${res.modelUsed} (${Date.now() - t0}ms)\nPreview: "${res.text.substring(0, 120)}..."`);
      passedCount++;
    } else {
      throw new Error(`Did not directly explain concept: ${res.text?.substring(0, 150)}`);
    }
  } catch (err) {
    fail('Test 2: Biology Question Not Stored In DB', err.message);
    failedCount++;
  }

  // --------------------------------------------------------------------------
  // TEST 3: Follow-up Question Referring to Previous Answer ("Why?")
  // --------------------------------------------------------------------------
  try {
    console.log(`\n[Test 3/8] Executing: Follow-up question referring to previous turn ("Why?")...`);
    const t0 = Date.now();
    const history = [
      { sender: 'user', text: 'What is insulin and what does it do to blood sugar?' },
      { sender: 'tutor', text: 'Insulin is a peptide hormone secreted by pancreatic beta cells. It lowers blood glucose by stimulating GLUT4 transporter translocation in skeletal muscle and adipose tissue.' },
    ];

    const res = await scientificAiService.processQuery({
      query: 'Why does this GLUT4 translocation occur only in muscle and fat cells rather than brain neurons?',
      history,
      learningMode: 'exam',
    });

    const hasContext = res.text.toLowerCase().includes('glut') ||
                       res.text.toLowerCase().includes('brain') ||
                       res.text.toLowerCase().includes('neuron') ||
                       res.text.toLowerCase().includes('muscle');

    if (res && res.text && hasContext) {
      pass('Test 3: Follow-Up Context Understanding', `Model: ${res.modelUsed} (${Date.now() - t0}ms)\nPreview: "${res.text.substring(0, 120)}..."`);
      passedCount++;
    } else {
      throw new Error(`Failed to maintain antecedent context: ${res.text?.substring(0, 150)}`);
    }
  } catch (err) {
    fail('Test 3: Follow-Up Context Understanding', err.message);
    failedCount++;
  }

  // --------------------------------------------------------------------------
  // TEST 4: Request for Simpler Explanation ("I don't understand, make it simpler")
  // --------------------------------------------------------------------------
  try {
    console.log(`\n[Test 4/8] Executing: Request for simpler explanation / analogy...`);
    const t0 = Date.now();
    const history = [
      { sender: 'user', text: 'How does an action potential travel down an axon?' },
      { sender: 'tutor', text: 'Voltage-gated sodium channels open causing rapid depolarization (+30mV), followed by delayed rectifier potassium channels causing repolarization and hyperpolarization along nodes of Ranvier.' },
    ];

    const res = await scientificAiService.processQuery({
      query: "I don't understand all that terminology. Can you explain that more simply with an everyday analogy?",
      history,
      learningMode: 'basic',
    });

    if (res && res.text && res.text.length > 50) {
      pass('Test 4: Simpler Explanation & Analogy Request', `Model: ${res.modelUsed} (${Date.now() - t0}ms)\nPreview: "${res.text.substring(0, 120)}..."`);
      passedCount++;
    } else {
      throw new Error(`Response too short or missing simplification: ${res.text}`);
    }
  } catch (err) {
    fail('Test 4: Simpler Explanation & Analogy Request', err.message);
    failedCount++;
  }

  // --------------------------------------------------------------------------
  // TEST 5: Deep Learning Question about Insulin
  // --------------------------------------------------------------------------
  try {
    console.log(`\n[Test 5/8] Executing: Deep Learning multi-scale insulin question...`);
    const t0 = Date.now();
    const res = await scientificAiService.processQuery({
      query: 'Explain insulin action at the molecular level, detailing the tyrosine kinase receptor, IRS-1, PI3K, and GLUT4 vesicle exocytosis.',
      learningMode: 'deep',
    });

    const hasMolecularTerms = res.text.toLowerCase().includes('tyrosine kinase') ||
                              res.text.toLowerCase().includes('irs') ||
                              res.text.toLowerCase().includes('pi3k') ||
                              res.text.toLowerCase().includes('glut4');

    const hasVisPlan = res.visualisationPlan !== null;

    if (res && res.text && hasMolecularTerms) {
      pass('Test 5: Deep Learning Multi-Scale Insulin', `Model: ${res.modelUsed} (${Date.now() - t0}ms)\nVisualisation Attached: ${hasVisPlan ? res.visualisationPlan.topic : 'None'}\nPreview: "${res.text.substring(0, 120)}..."`);
      passedCount++;
    } else {
      throw new Error(`Missing expected molecular detail in Deep Learning mode: ${res.text?.substring(0, 150)}`);
    }
  } catch (err) {
    fail('Test 5: Deep Learning Multi-Scale Insulin', err.message);
    failedCount++;
  }

  // --------------------------------------------------------------------------
  // TEST 6: General Conversation Message
  // --------------------------------------------------------------------------
  try {
    console.log(`\n[Test 6/8] Executing: General conversation message...`);
    const t0 = Date.now();
    const res = await scientificAiService.processQuery({
      query: 'What do you think is the most fascinating system in the human body and why?',
      learningMode: 'basic',
    });

    if (res && res.text && res.text.length > 30 && !res.text.includes('No relevant information found')) {
      pass('Test 6: General Conversation Message', `Model: ${res.modelUsed} (${Date.now() - t0}ms)\nPreview: "${res.text.substring(0, 120)}..."`);
      passedCount++;
    } else {
      throw new Error(`Failed to handle conversation naturally: ${res.text}`);
    }
  } catch (err) {
    fail('Test 6: General Conversation Message', err.message);
    failedCount++;
  }

  // --------------------------------------------------------------------------
  // TEST 7: Missing or Invalid API Key Error Handling
  // --------------------------------------------------------------------------
  try {
    console.log(`\n[Test 7/8] Executing: Missing / invalid API key rejection...`);
    const originalKey = process.env.GEMINI_API_KEY;
    try {
      // Temporarily set an invalid key
      process.env.GEMINI_API_KEY = 'AIzaSy_INVALID_KEY_FOR_TESTING_12345';
      let errorThrown = false;
      try {
        await scientificAiService.processQuery({
          query: 'What is a cell?',
          learningMode: 'basic',
        });
      } catch (err) {
        errorThrown = true;
        if (err.code === 'INVALID_API_KEY' || err.statusCode === 401 || err.statusCode === 503 || err.message.includes('invalid') || err.message.includes('API key')) {
          pass('Test 7: Missing / Invalid API Key Handling', `Properly threw error: [${err.code || 'ERROR'}] ${err.message}`);
          passedCount++;
        } else {
          throw new Error(`Threw unexpected error format: ${err.message}`);
        }
      }

      if (!errorThrown) {
        throw new Error('Expected invalid key to throw an error, but it succeeded or returned fake AI answer.');
      }
    } finally {
      process.env.GEMINI_API_KEY = originalKey;
    }
  } catch (err) {
    fail('Test 7: Missing / Invalid API Key Handling', err.message);
    failedCount++;
  }

  // --------------------------------------------------------------------------
  // TEST 8: Temporary Gemini API Failure Handling
  // --------------------------------------------------------------------------
  try {
    console.log(`\n[Test 8/8] Executing: Temporary upstream API failure handling...`);
    const originalPrimary = scientificAiService.primaryModel;
    const originalFallback = scientificAiService.fallbackModel;

    try {
      // Configure non-existent models to simulate service downtime
      scientificAiService.primaryModel = 'models/simulated-unavailable-model-primary';
      scientificAiService.fallbackModel = 'models/simulated-unavailable-model-fallback';

      let failureCaught = false;
      try {
        await scientificAiService.processQuery({
          query: 'What is ATP?',
          learningMode: 'basic',
        });
      } catch (err) {
        failureCaught = true;
        if (err.code === 'GEMINI_API_FAILURE' || err.statusCode === 503 || err.message.includes('temporarily unavailable')) {
          pass('Test 8: Temporary API Failure Handling', `Correctly caught and reported failure: [${err.code}] ${err.message}`);
          passedCount++;
        } else {
          throw new Error(`Unexpected error: ${err.message}`);
        }
      }

      if (!failureCaught) {
        throw new Error('Did not catch temporary service failure.');
      }
    } finally {
      scientificAiService.primaryModel = originalPrimary;
      scientificAiService.fallbackModel = originalFallback;
    }
  } catch (err) {
    fail('Test 8: Temporary API Failure Handling', err.message);
    failedCount++;
  }

  // --------------------------------------------------------------------------
  // Summary Report
  // --------------------------------------------------------------------------
  console.log(`\n${colors.bold}========================================================================${colors.reset}`);
  console.log(`${colors.bold}   TEST SUMMARY: ${passedCount}/8 PASSED, ${failedCount}/8 FAILED${colors.reset}`);
  console.log(`${colors.bold}========================================================================${colors.reset}\n`);

  if (failedCount > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTestSuite();
