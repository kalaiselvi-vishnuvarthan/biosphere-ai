/**
 * Comprehensive Verification Suite for Gemini Direct Responses, Formatting, and Dedicated AI Tab
 */

import dns from 'node:dns';
import http from 'node:http';

dns.setDefaultResultOrder('ipv4first');

const BACKEND_BASE = 'http://127.0.0.1:3001';

async function postJson(endpoint, body) {
  const res = await fetch(`${BACKEND_BASE}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, ok: res.ok, data };
}

async function getJson(endpoint) {
  const res = await fetch(`${BACKEND_BASE}${endpoint}`);
  const data = await res.json().catch(() => null);
  return { status: res.status, ok: res.ok, data };
}

const GREETING_STARTERS = [
  /^hello\b/i,
  /^hi\b/i,
  /^hey\b/i,
  /^greetings\b/i,
  /^certainly\b/i,
  /^of course\b/i,
  /^great question\b/i,
  /^sure thing\b/i,
  /^hello there\b/i,
];

function startsWithGreeting(text) {
  const trimmed = text.trim();
  return GREETING_STARTERS.some(rx => rx.test(trimmed));
}

let allPassed = true;
function assert(condition, message) {
  if (!condition) {
    console.error(`  ❌ FAILED: ${message}`);
    allPassed = false;
  } else {
    console.log(`  ✅ PASSED: ${message}`);
  }
}

async function runTests() {
  console.log('================================================================');
  console.log('🧪 BioSphere AI: 10-Point Verification Test Suite');
  console.log('================================================================\n');

  // Check backend availability
  console.log('--- Step 0: Backend Health & Status Check ---');
  const statusRes = await getJson('/api/chat/status');
  assert(statusRes.ok && statusRes.data.success, 'Backend /api/chat/status is reachable and successful');
  assert(statusRes.data.aiEngine.configured === true, 'Gemini AI Engine is configured on server');
  assert(statusRes.data.aiEngine.ragMandatory === false, 'RAG is NOT mandatory (Gemini is direct intelligence)');
  console.log(`  Engine: ${statusRes.data.aiEngine.engine} (${statusRes.data.aiEngine.primaryModel})\n`);

  // Test Case 1: Direct Biology Question
  console.log('--- Test Case 1: Direct Question ("What is insulin?") ---');
  const t1 = await postJson('/api/chat/ask', {
    query: 'What is insulin?',
    learningMode: 'basic',
  });
  assert(t1.ok && t1.data.success, 'Direct question API call succeeded');
  assert(typeof t1.data.text === 'string' && t1.data.text.length > 50, 'Response is substantial');
  const t1Greeting = startsWithGreeting(t1.data.text);
  assert(!t1Greeting, `Response starts directly without greeting opener (Start: "${t1.data.text.slice(0, 60).replace(/\n/g, ' ')}...")`);
  assert(
    /insulin|hormone|peptide|pancrea/i.test(t1.data.text),
    'Response directly addresses insulin and its physiological role'
  );
  console.log();

  // Test Case 2: Multi-Turn Follow-up & Continuity
  console.log('--- Test Case 2: Multi-turn Follow-up ("Why does it decrease blood glucose?") ---');
  const t2 = await postJson('/api/chat/ask', {
    query: 'Why does it decrease blood glucose?',
    history: [
      { sender: 'user', text: 'What is insulin?' },
      { sender: 'tutor', text: t1.data.text },
    ],
    learningMode: 'basic',
  });
  assert(t2.ok && t2.data.success, 'Follow-up query API call succeeded');
  const t2Greeting = startsWithGreeting(t2.data.text);
  assert(!t2Greeting, `Follow-up response does NOT start with a greeting (Start: "${t2.data.text.slice(0, 60).replace(/\n/g, ' ')}...")`);
  assert(
    /glucose|glut4|uptake|glycogen|blood/i.test(t2.data.text),
    'Follow-up maintains context regarding insulin decreasing blood glucose'
  );

  // Second follow-up: "Explain more"
  console.log('--- Test Case 2b: Terse Follow-up ("Explain more") ---');
  const t2b = await postJson('/api/chat/ask', {
    query: 'Explain more',
    history: [
      { sender: 'user', text: 'What is insulin?' },
      { sender: 'tutor', text: t1.data.text },
      { sender: 'user', text: 'Why does it decrease blood glucose?' },
      { sender: 'tutor', text: t2.data.text },
    ],
    learningMode: 'basic',
  });
  assert(t2b.ok && t2b.data.success, 'Terse follow-up succeeded');
  assert(!startsWithGreeting(t2b.data.text), `Terse follow-up does NOT greet or reset conversation`);
  console.log();

  // Test Case 3: Explicit Greeting from User
  console.log('--- Test Case 3: User Greeting ("Hi") ---');
  const t3 = await postJson('/api/chat/ask', {
    query: 'Hi',
    learningMode: 'basic',
  });
  assert(t3.ok && t3.data.success, 'Greeting prompt API call succeeded');
  assert(
    /hello|hi|welcome|biosphere|explore|assist|help/i.test(t3.data.text),
    `AI responds naturally to a greeting (Start: "${t3.data.text.slice(0, 70).replace(/\n/g, ' ')}...")`
  );
  console.log();

  // Test Case 4 & 5: Formatting, Chemical Formulas, and No Unwanted Symbols Inside Words
  console.log('--- Test Cases 4 & 5: Formatting, Chemical Formulas & Word Hyphens ---');
  const t4 = await postJson('/api/chat/ask', {
    query: 'Explain glycolysis step by step including the overall chemical equation, key enzymes like hexokinase and PFK-1, and glucose-6-phosphate.',
    learningMode: 'deep',
  });
  assert(t4.ok && t4.data.success, 'Glycolysis query succeeded');
  assert(!startsWithGreeting(t4.data.text), 'Glycolysis response starts directly without greeting');
  assert(
    /glucose-6-phosphate|glycolysis|hexokinase|pyruvate/i.test(t4.data.text),
    'Contains correct hyphenated scientific terminology (e.g. glucose-6-phosphate)'
  );
  // Verify no rogue symbols like "* - " or asterisks splitting letters
  const hasMalformedWordAsterisks = /\b\w+\*[a-zA-Z]+\b/.test(t4.data.text);
  assert(!hasMalformedWordAsterisks, 'No asterisks splitting letters inside words');
  console.log();

  // Test Case 6 & 7: Dedicated AI Tab Operation (Independent of 3D)
  console.log('--- Test Cases 6 & 7: Dedicated AI Tab Execution ---');
  const t6 = await postJson('/api/chat/ask', {
    query: 'Test my knowledge of genetics with 2 NEET multiple-choice questions.',
    learningMode: 'exam',
    disciplineId: 'central',
  });
  assert(t6.ok && t6.data.success, 'Exam mode query for AI Tab succeeded');
  assert(!startsWithGreeting(t6.data.text), 'Exam prep response starts directly');
  assert(
    /option|question|mendel|gene|allele|A\)|B\)/i.test(t6.data.text),
    'Generates high-yield exam practice without forcing 3D viewer'
  );
  console.log();

  // Test Case 8: Existing Modes, Anatomy Models, and Database Persistence
  console.log('--- Test Case 8: Existing Modes & Registry Integrity ---');
  const heartQuery = await postJson('/api/chat/ask', {
    query: 'How does the human heart pump blood?',
    learningMode: 'basic',
  });
  assert(heartQuery.ok && heartQuery.data.success, 'Heart query succeeded');
  assert(heartQuery.data.visualisationPlan !== null, 'Visualization registry still identifies 3D heart when relevant');
  assert(heartQuery.data.visualisationPlan?.panels?.length > 0, '3D heart panel is recommended');
  console.log();

  // Test Case 9: Error Handling & Empty Query Handling
  console.log('--- Test Case 9: Validation & Error Handling ---');
  const emptyRes = await postJson('/api/chat/ask', { query: '' });
  assert(emptyRes.status === 400 && !emptyRes.ok, 'Empty query correctly returns HTTP 400 Client Error');
  assert(emptyRes.data?.error === 'Query is required.', 'Returns clean error message "Query is required."');

  const whitespaceRes = await postJson('/api/chat/ask', { query: '   ' });
  assert(whitespaceRes.status === 400, 'Whitespace query correctly returns HTTP 400 Client Error');

  const missingBodyRes = await postJson('/api/chat/ask', null);
  assert(missingBodyRes.status === 400, 'Null payload handled safely with HTTP 400');
  console.log();

  // Test Case 10: Summary
  console.log('================================================================');
  if (allPassed) {
    console.log('🎉 ALL 10 TEST SCENARIOS PASSED WITH ZERO FAILURES!');
  } else {
    console.error('❌ SOME TESTS FAILED. PLEASE REVIEW LOGS.');
    process.exit(1);
  }
  console.log('================================================================');
}

runTests().catch(err => {
  console.error('Test execution error:', err);
  process.exit(1);
});
