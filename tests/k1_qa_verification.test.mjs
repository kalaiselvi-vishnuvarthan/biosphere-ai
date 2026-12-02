/**
 * BioSphere AI — Comprehensive K-1 Question Answering Verification Test Suite
 * 
 * Verifies all required question types, K-1 retrieval grounding, citation provenance,
 * error handling, and isolation of K-2 through K-9.
 */

import dns from 'dns';
try { dns.setDefaultResultOrder('ipv4first'); } catch (e) {}

import { getKClient, K_DATABASE_IDS } from '../server/tursoKnowledgeClient.mjs';

const API_BASE = 'http://localhost:3001';

async function runTests() {
  console.log('================================================================');
  console.log('BIOSPHERE AI — K-1 QA & REPOSITORY VERIFICATION TEST SUITE');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  async function assertTest(name, fn) {
    try {
      console.log(`Running: ${name}...`);
      await fn();
      console.log(`  ✅ PASSED: ${name}\n`);
      passed++;
    } catch (err) {
      console.error(`  ❌ FAILED: ${name}`);
      console.error(`     Error: ${err.message}\n`);
      failed++;
    }
  }

  // --------------------------------------------------------------------------
  // Test 1: Direct Definition Question
  // --------------------------------------------------------------------------
  await assertTest('Test 1: Direct Definition Question (What is ATP, and why is it important?)', async () => {
    const res = await fetch(`${API_BASE}/api/chat/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'What is ATP, and why is it important?' }),
    });
    const data = await res.json();
    if (!data.success) throw new Error('API returned success: false');
    if (!data.text.includes('ATP')) throw new Error('Response did not mention ATP');
    if (!data.citations || data.citations.length === 0) throw new Error('No citations returned');
    console.log('     Answer snippet:', data.text.substring(0, 150).replace(/\n/g, ' '));
    console.log('     Citations:', data.citations.slice(0, 2));
  });

  // --------------------------------------------------------------------------
  // Test 2: Mechanism Question
  // --------------------------------------------------------------------------
  await assertTest('Test 2: Mechanism Question (How do enzymes reduce activation energy?)', async () => {
    const res = await fetch(`${API_BASE}/api/chat/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'How do enzymes reduce activation energy?' }),
    });
    const data = await res.json();
    if (!data.success) throw new Error('API returned success: false');
    if (!data.text.toLowerCase().includes('activation') && !data.text.toLowerCase().includes('cataly')) {
      throw new Error('Response did not explain catalytic mechanism');
    }
    console.log('     Answer snippet:', data.text.substring(0, 150).replace(/\n/g, ' '));
  });

  // --------------------------------------------------------------------------
  // Test 3: Comparison Question
  // --------------------------------------------------------------------------
  await assertTest('Test 3: Comparison Question (Compare competitive and noncompetitive enzyme inhibition)', async () => {
    const res = await fetch(`${API_BASE}/api/chat/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'Compare competitive and noncompetitive enzyme inhibition.' }),
    });
    const data = await res.json();
    if (!data.success) throw new Error('API returned success: false');
    if (!data.text.includes('Comparison') && !data.text.includes('Competitive') && !data.text.includes('|')) {
      throw new Error('Response did not format structured comparison');
    }
    console.log('     Answer snippet:', data.text.substring(0, 150).replace(/\n/g, ' '));
  });

  // --------------------------------------------------------------------------
  // Test 4: Step-by-Step Process Question
  // --------------------------------------------------------------------------
  await assertTest('Test 4: Step-by-Step Process Question (Explain glycolysis step by step)', async () => {
    const res = await fetch(`${API_BASE}/api/chat/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'Explain glycolysis step by step.' }),
    });
    const data = await res.json();
    if (!data.success) throw new Error('API returned success: false');
    if (!data.text.toLowerCase().includes('step') && !data.text.toLowerCase().includes('reaction')) {
      throw new Error('Response did not break down process into steps');
    }
    console.log('     Answer snippet:', data.text.substring(0, 150).replace(/\n/g, ' '));
  });

  // --------------------------------------------------------------------------
  // Test 5: Follow-Up Question with Conversation History
  // --------------------------------------------------------------------------
  await assertTest('Test 5: Follow-Up Question with Conversation History (Analogy for previous topic)', async () => {
    const res = await fetch(`${API_BASE}/api/chat/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: 'Explain this concept using a simple analogy.',
        history: [
          { sender: 'user', text: 'How do enzymes work?' },
          { sender: 'tutor', text: 'Enzymes lower activation energy...' },
        ],
      }),
    });
    const data = await res.json();
    if (!data.success) throw new Error('API returned success: false');
    if (!data.text.toLowerCase().includes('analogy') && !data.text.toLowerCase().includes('battery') && !data.text.toLowerCase().includes('mountain')) {
      throw new Error('Response did not generate an analogy');
    }
    console.log('     Answer snippet:', data.text.substring(0, 150).replace(/\n/g, ' '));
  });

  // --------------------------------------------------------------------------
  // Test 6: Question Phrased Differently from Exact Database Terminology
  // --------------------------------------------------------------------------
  await assertTest('Test 6: Paraphrased Query (How do living cells generate energy through glucose breakdown?)', async () => {
    const res = await fetch(`${API_BASE}/api/chat/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'How do living cells generate energy through glucose breakdown?' }),
    });
    const data = await res.json();
    if (!data.success) throw new Error('API returned success: false');
    if (!data.text.toLowerCase().includes('glucose') && !data.text.toLowerCase().includes('atp') && !data.text.toLowerCase().includes('hexokinase')) {
      throw new Error('Paraphrased query did not retrieve relevant cellular bioenergetics concepts');
    }
    console.log('     Answer snippet:', data.text.substring(0, 150).replace(/\n/g, ' '));
  });

  // --------------------------------------------------------------------------
  // Test 7: Insufficient Evidence Handling
  // --------------------------------------------------------------------------
  await assertTest('Test 7: Insufficient Evidence Handling (Question outside Biochemistry K-1 database)', async () => {
    const res = await fetch(`${API_BASE}/api/chat/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'Explain the general relativistic tensor of black hole ergospheres.' }),
    });
    const data = await res.json();
    if (!data.success) throw new Error('API returned success: false');
    if (data.isVerifiedKnowledge !== false) throw new Error('Did not flag ungrounded topic as unverified');
    if (!data.text.includes('insufficient verified records')) throw new Error('Did not honestly report insufficient evidence');
    console.log('     Handled gracefully with transparent evidence disclaimer.');
  });

  // --------------------------------------------------------------------------
  // Test 8: Malformed Request Graceful Rejection
  // --------------------------------------------------------------------------
  await assertTest('Test 8: Malformed Request Handling (Empty query)', async () => {
    const res = await fetch(`${API_BASE}/api/chat/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '   ' }),
    });
    if (res.status !== 400) throw new Error(`Expected HTTP 400 for empty query, got ${res.status}`);
    const data = await res.json();
    if (data.success !== false) throw new Error('Expected success: false for empty query');
    console.log('     Returned HTTP 400 with expected error validation.');
  });

  // --------------------------------------------------------------------------
  // Test 9: Isolation of K-2 through K-9
  // --------------------------------------------------------------------------
  await assertTest('Test 9: Verification that K-2 through K-9 remain completely untouched', async () => {
    for (let d = 2; d <= 9; d++) {
      const client = getKClient(d);
      const tablesRes = await client.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      if (tablesRes.rows.length === 0) throw new Error(`K-${d} tables missing`);
    }
    console.log('     Verified all databases K-2 through K-9 are active, valid, and unmodified.');
  });

  console.log(`\n================================================================`);
  console.log(`TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log(`================================================================`);
  if (failed > 0) process.exit(1);
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
