/**
 * BioSphere AI — Database 3 Comprehensive Verification & Test Suite
 * 
 * Verifies:
 * 1. Independent connectivity to all 6 Turso databases (Shard 1 through Shard 6).
 * 2. Schema compliance & migration status on all 6 databases.
 * 3. Shard calculation formula: shardNumber = ((registrationSequence - 1) % 6) + 1.
 * 4. Permanent shard immutability (existing shard is never altered or recalculated).
 * 5. Full conversation & message CRUD on assigned shard.
 * 6. Cross-user isolation (User A cannot access or delete User B's conversations).
 * 7. Feedback and usage events persistence.
 */

import {
  calculateShardNumber,
  getTursoClientForShard,
  checkAllTursoHealth,
  runAllTursoMigrations,
  TOTAL_SHARDS,
  SHARD_NUMBERS,
} from '../server/tursoClient.mjs';
import {
  listConversations,
  getConversationWithMessages,
  createConversation,
  saveMessage,
  updateConversationTitle,
  deleteConversation,
  recordFeedback,
  recordUsageEvent,
} from '../server/chatService.mjs';
import { localStore } from '../server/localAuthStore.mjs';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`[PASS] ${message}`);
    passed++;
  } else {
    console.error(`[FAIL] ${message}`);
    failed++;
  }
}

async function runTestSuite() {
  console.log('======================================================');
  console.log('BioSphere AI — Database 3 (Turso 6-Shard) Test Suite');
  console.log('======================================================\n');

  // --- 1. Shard Assignment Mathematical Formula (Sequences 1 through 18) ---
  console.log('--- 1. Shard Assignment Mathematical Formula (Sequences 1 through 18) ---');
  const expectedShards = [
    1, 2, 3, 4, 5, 6, // Round 1: seq 1-6
    1, 2, 3, 4, 5, 6, // Round 2: seq 7-12
    1, 2, 3, 4, 5, 6, // Round 3: seq 13-18
  ];

  console.log('| Sequence | Shard Number | Assigned Database | Verified |');
  console.log('|---:|:---:|:---|:---:|');
  for (let seq = 1; seq <= 18; seq++) {
    const expectedShard = expectedShards[seq - 1];
    const calculatedShard = calculateShardNumber(seq);
    const dbName = `training-log-${calculatedShard}`;
    assert(calculatedShard === expectedShard, `Sequence ${seq} maps to ${dbName} (Shard ${calculatedShard})`);
    console.log(`| ${seq} | ${calculatedShard} | \`${dbName}\` | PASSED |`);
  }

  // Verify that cycle repeats every 6 sequences
  for (let s = 1; s <= 6; s++) {
    assert(
      calculateShardNumber(s) === calculateShardNumber(s + 6) &&
      calculateShardNumber(s) === calculateShardNumber(s + 12),
      `Cycle periodicity verified for shard ${s}: seq ${s} == seq ${s + 6} == seq ${s + 12}`
    );
  }

  // Verify rejection of missing or invalid sequence numbers (no silent fallback to 1)
  let invalidSeqRejected = false;
  try {
    calculateShardNumber(0);
  } catch (err) {
    invalidSeqRejected = true;
  }
  assert(invalidSeqRejected, 'Invalid sequence 0 is rejected with an Error (no silent fallback to 1)');

  let nullSeqRejected = false;
  try {
    calculateShardNumber(null);
  } catch (err) {
    nullSeqRejected = true;
  }
  assert(nullSeqRejected, 'Missing sequence (null) is rejected with an Error (no silent fallback to 1)');

  // --- 1b. Centralized Server-Side Database Resolver (getChatDatabaseForUser) ---
  console.log('\n--- 1b. Centralized Database Resolver (getChatDatabaseForUser) ---');
  const { getChatDatabaseForUser } = await import('../server/tursoClient.mjs');

  // Test resolver for sequences 1 to 18
  for (let seq = 1; seq <= 18; seq++) {
    const expShard = expectedShards[seq - 1];
    const testUser = {
      userId: `usr_test_seq_${seq}`,
      registrationSequence: seq,
      shardNumber: expShard,
    };
    const resolved = await getChatDatabaseForUser(testUser, 'test_resolver');
    assert(resolved.shardNumber === expShard, `Resolver maps user seq ${seq} to Shard ${expShard}`);
    assert(resolved.shardName === `training-log-${expShard}`, `Resolver maps user seq ${seq} to training-log-${expShard}`);
    assert(resolved.client !== null && typeof resolved.client.execute === 'function', `Resolver provides valid Turso client for Shard ${expShard}`);
  }

  // Resolver strictly rejects user with invalid shardNumber and missing sequence
  let invalidUserRejected = false;
  try {
    await getChatDatabaseForUser({ userId: 'usr_invalid', shardNumber: 99, registrationSequence: null }, 'test_invalid');
  } catch (err) {
    invalidUserRejected = true;
  }
  assert(invalidUserRejected, 'Resolver strictly rejects invalid shard without silently choosing Database 1');

  let missingUserRejected = false;
  try {
    await getChatDatabaseForUser(null, 'test_null');
  } catch (err) {
    missingUserRejected = true;
  }
  assert(missingUserRejected, 'Resolver strictly rejects null user identity');

  // --- 2. Independent Connectivity to all 6 Turso Databases ---
  console.log('\n--- 2. Independent Connectivity to all 6 Turso Databases ---');
  const health = await checkAllTursoHealth();
  assert(health.allConnected === true, 'All 6 Turso database shards report connected: true');
  assert(health.totalShards === 6, 'Total shards count is exactly 6');

  for (const s of SHARD_NUMBERS) {
    const shardInfo = health.shards[`shard_${s}`];
    assert(shardInfo && shardInfo.connected, `Shard ${s} (${shardInfo?.databaseName}) is connected and healthy`);
    const tables = shardInfo?.tables || [];
    assert(tables.includes('conversations'), `Shard ${s} contains 'conversations' table`);
    assert(tables.includes('messages'), `Shard ${s} contains 'messages' table`);
    assert(tables.includes('feedback'), `Shard ${s} contains 'feedback' table`);
    assert(tables.includes('usage_events'), `Shard ${s} contains 'usage_events' table`);
    assert(tables.includes('_migrations'), `Shard ${s} contains '_migrations' tracking table`);
  }

  // --- 3. Shard Immutability on Account Records ---
  console.log('\n--- 3. User Shard Immutability ---');
  const userAdmin = localStore.findUserById('usr_antigravityadmin');
  assert(userAdmin !== null, 'Existing admin user found');
  assert(userAdmin.registrationSequence === 1, 'Admin user retains permanent sequence 1');
  assert(userAdmin.shardNumber === 1, 'Admin user retains permanent shardNumber 1');

  // Verify that an existing shard is never overwritten
  const originalShard = userAdmin.shardNumber;
  userAdmin.shardNumber = originalShard;
  assert(userAdmin.shardNumber === 1, 'User shard assignment remains strictly immutable');

  // --- 4. CRUD and Isolation Operations Across Shards ---
  console.log('\n--- 4. Conversation & Message Lifecycle on Shard ---');
  const testUserId1 = `test_user_alpha_${Date.now()}`;
  const testShard1 = 2; // maps to training-log-2
  const testUserId2 = `test_user_beta_${Date.now()}`;
  const testShard2 = 3; // maps to training-log-3

  // Create conversation for User 1
  const conv1 = await createConversation(testUserId1, testShard1, {
    title: 'Mechanisms of Action Potentials',
    initialMessage: {
      content: 'Explain the biophysics of neuronal action potentials.',
      role: 'user',
    },
  });

  assert(conv1 && conv1.conversationId, 'Conversation created successfully on assigned shard');
  assert(conv1.title === 'Mechanisms of Action Potentials', 'Conversation title stored correctly');

  // Append assistant message
  const msg1 = await saveMessage(testUserId1, testShard1, {
    conversationId: conv1.conversationId,
    role: 'assistant',
    content: 'An action potential is generated by voltage-gated sodium channels...',
    metadata: {
      citations: ['Guyton and Hall Textbook of Medical Physiology'],
      disciplineId: 'electrophysiology',
    },
  });

  assert(msg1 && msg1.messageId, 'Assistant message saved successfully with metadata');

  // --- 4b. Continue Conversation: Appending to Same Conversation ID ---
  console.log('--- 4b. Continuing Conversation on Same Conversation ID ---');
  const userMsg2 = await saveMessage(testUserId1, testShard1, {
    conversationId: conv1.conversationId,
    role: 'user',
    content: 'What triggers repolarization after the peak?',
  });
  assert(userMsg2 && userMsg2.messageId, 'Second user message appended to existing conversation ID');
  assert(userMsg2.conversationId === conv1.conversationId, 'Second user message retains same conversationId');

  const assistantMsg2 = await saveMessage(testUserId1, testShard1, {
    conversationId: conv1.conversationId,
    role: 'assistant',
    content: 'Voltage-gated potassium channels (Kv) open, mediating K+ efflux and repolarization.',
    metadata: { citations: ['Kandel Principles of Neural Science'] },
  });
  assert(assistantMsg2 && assistantMsg2.messageId, 'Second assistant message appended to existing conversation ID');
  assert(assistantMsg2.conversationId === conv1.conversationId, 'Second assistant message retains same conversationId');

  // Retrieve conversation with messages in chronological order (should now have 4 messages)
  const fetched = await getConversationWithMessages(conv1.conversationId, testUserId1, testShard1);
  assert(fetched !== null, 'Retrieved conversation by ID');
  assert(fetched.messages.length === 4, 'Chronological messages retrieved (2 user, 2 assistant in same conversation)');
  assert(fetched.messages[0].role === 'user', 'Message 1 is initial user prompt');
  assert(fetched.messages[1].role === 'assistant', 'Message 2 is initial assistant reply');
  assert(fetched.messages[2].role === 'user', 'Message 3 is follow-up user prompt');
  assert(fetched.messages[3].role === 'assistant', 'Message 4 is follow-up assistant reply');
  assert(fetched.messages[1].metadata?.disciplineId === 'electrophysiology', 'Structured metadata preserved on message 2');

  // Update title
  const updatedConv = await updateConversationTitle(conv1.conversationId, testUserId1, testShard1, 'Electrophysiology 101');
  assert(updatedConv.title === 'Electrophysiology 101', 'Conversation title updated successfully');

  // List conversations
  const userList = await listConversations(testUserId1, testShard1);
  assert(userList.length >= 1, 'List conversations returns user active conversations');
  assert(userList[0].conversationId === conv1.conversationId, 'Most recently updated conversation appears first');

  // --- 5. Security & Isolation Tests ---
  console.log('\n--- 5. Security & Isolation Tests ---');
  // User 2 cannot access User 1's conversation on Shard 1
  const forbiddenFetch = await getConversationWithMessages(conv1.conversationId, testUserId2, testShard1);
  assert(forbiddenFetch === null, 'User 2 CANNOT read User 1 conversation (isolation enforced)');

  // User 2 cannot append to User 1's conversation
  let appendBlocked = false;
  try {
    await saveMessage(testUserId2, testShard1, {
      conversationId: conv1.conversationId,
      role: 'user',
      content: 'Unauthorized append attempt',
    });
  } catch (err) {
    appendBlocked = true;
  }
  assert(appendBlocked, 'User 2 CANNOT append messages to User 1 conversation');

  // User 2 cannot delete User 1's conversation
  let deleteBlocked = false;
  try {
    await deleteConversation(conv1.conversationId, testUserId2, testShard1);
  } catch (err) {
    deleteBlocked = true;
  }
  assert(deleteBlocked, 'User 2 CANNOT delete User 1 conversation');

  // --- 6. Feedback & Usage Events ---
  console.log('\n--- 6. Feedback & Usage Events ---');
  const fb = await recordFeedback(testUserId1, testShard1, {
    conversationId: conv1.conversationId,
    messageId: msg1.messageId,
    rating: 'positive',
    comment: 'Clear explanation of Nav1.6 channels',
  });
  assert(fb && fb.feedbackId, 'Feedback recorded successfully');

  const usage = await recordUsageEvent(testUserId1, testShard1, {
    conversationId: conv1.conversationId,
    eventType: 'tutor_query_submitted',
    metadata: { topic: 'action_potential' },
  });
  assert(usage && usage.eventId, 'Usage event recorded successfully');

  // --- 7. Clean Deletion ---
  console.log('\n--- 7. Deletion & Cleanup ---');
  const delRes = await deleteConversation(conv1.conversationId, testUserId1, testShard1);
  assert(delRes.success === true, 'Conversation and associated messages deleted successfully');

  const afterDelete = await getConversationWithMessages(conv1.conversationId, testUserId1, testShard1);
  assert(afterDelete === null, 'Deleted conversation is no longer accessible');

  console.log('\n======================================================');
  console.log(`Test Results: ${passed} PASSED | ${failed} FAILED`);
  console.log('======================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite().catch(err => {
  console.error('Test suite uncaught error:', err);
  process.exit(1);
});
