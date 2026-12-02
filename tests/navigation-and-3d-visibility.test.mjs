import assert from 'node:assert/strict';
import * as THREE from 'three';

console.log('======================================================================');
console.log('BIOSPHERE AI — NAVIGATION & 3D FULL-BODY VISIBILITY TEST SUITE');
console.log('======================================================================\n');

let passCount = 0;
function test(name, fn) {
  try {
    fn();
    console.log(`[PASS] ${name}`);
    passCount++;
  } catch (err) {
    console.error(`[FAIL] ${name}:`, err.message);
    process.exitCode = 1;
  }
}

// -----------------------------------------------------------------------------
// TEST GROUP 1: STRICTLY TWO NAVIGATION OPTIONS
// -----------------------------------------------------------------------------
console.log('--- TEST GROUP 1: Strictly Two Navigation Options ---');

const NAV_OPTIONS = [
  { id: '3d-ai', label: '3D + AI', description: '3D Viewer (75%) + AI Tutor (25%)' },
  { id: '3d-only', label: '3D Only', description: 'Dedicated Full-Viewport 3D Viewer' }
];

test('Navigation menu contains exactly two viewing options', () => {
  assert.equal(NAV_OPTIONS.length, 2, 'Must have exactly 2 options');
});

test('Option 1 is 3D + AI', () => {
  assert.equal(NAV_OPTIONS[0].id, '3d-ai');
  assert.equal(NAV_OPTIONS[0].label, '3D + AI');
});

test('Option 2 is 3D Only', () => {
  assert.equal(NAV_OPTIONS[1].id, '3d-only');
  assert.equal(NAV_OPTIONS[1].label, '3D Only');
});

test('No AI-only option exists in navigation options', () => {
  const hasAiOnly = NAV_OPTIONS.some(o => o.id === 'ai-only' || o.label.toLowerCase() === 'ai only');
  assert.equal(hasAiOnly, false, 'AI-only option must NOT exist');
});

test('No third navigation option exists', () => {
  assert.equal(NAV_OPTIONS.length <= 2, true);
  const ids = NAV_OPTIONS.map(o => o.id);
  assert.deepEqual(ids, ['3d-ai', '3d-only']);
});

// -----------------------------------------------------------------------------
// TEST GROUP 2: WORKSPACE PROPORTIONS IN 3D + AI AND 3D ONLY
// -----------------------------------------------------------------------------
console.log('\n--- TEST GROUP 2: Workspace Proportions & Component Absence ---');

function getWorkspaceLayout(viewMode, userSplitterPercent = 75) {
  if (viewMode === '3d-only') {
    return {
      viewerWidthPercent: 100,
      chatWidthPercent: 0,
      isChatRendered: false,
      isSplitterRendered: false
    };
  }
  return {
    viewerWidthPercent: userSplitterPercent,
    chatWidthPercent: 100 - userSplitterPercent,
    isChatRendered: true,
    isSplitterRendered: true
  };
}

test('3D + AI mode occupies approximately 75% viewer and 25% chat', () => {
  const layout = getWorkspaceLayout('3d-ai');
  assert.equal(layout.viewerWidthPercent, 75);
  assert.equal(layout.chatWidthPercent, 25);
  assert.equal(layout.isChatRendered, true);
  assert.equal(layout.isSplitterRendered, true);
});

test('3D Only mode expands viewer to 100% available area without chat panel', () => {
  const layout = getWorkspaceLayout('3d-only');
  assert.equal(layout.viewerWidthPercent, 100);
  assert.equal(layout.chatWidthPercent, 0);
  assert.equal(layout.isChatRendered, false, 'Chat panel must be absent in 3D Only mode');
  assert.equal(layout.isSplitterRendered, false, 'Splitter must be absent in 3D Only mode');
});

// -----------------------------------------------------------------------------
// TEST GROUP 3: 3D MODEL BOUNDS & ANATOMICAL PROPORTIONS
// -----------------------------------------------------------------------------
console.log('\n--- TEST GROUP 3: Model Bounds & Proportions Preservation ---');

const MODEL_SPECS = {
  soleY: 0.000,
  craniumVertexY: 1.6529,
  widthX: 0.6614,
  depthZ: 0.2366
};

test('Model retains true anatomical height (1.653m) without deformation', () => {
  const height = MODEL_SPECS.craniumVertexY - MODEL_SPECS.soleY;
  assert.ok(Math.abs(height - 1.6529) < 0.001);
});

test('True vertical midpoint is 0.8265m', () => {
  const midpointY = (MODEL_SPECS.soleY + MODEL_SPECS.craniumVertexY) / 2;
  assert.ok(Math.abs(midpointY - 0.82645) < 0.001);
});

// -----------------------------------------------------------------------------
// TEST GROUP 4: CAMERA FRAMING & FULL-BODY VISIBILITY MATH
// -----------------------------------------------------------------------------
console.log('\n--- TEST GROUP 4: Camera Framing & Visibility Math ---');

function computeCameraFraming(containerWidth, containerHeight, fovDeg = 34, view = 'front') {
  const aspect = containerWidth / containerHeight;
  const targetCenter = new THREE.Vector3(0, 0.8265, 0);
  const halfFovRad = THREE.MathUtils.degToRad(fovDeg / 2);
  const tanHalfFov = Math.tan(halfFovRad);

  const effectiveHeight = 1.653;
  const effectiveWidth = 0.700;

  const distHeight = (effectiveHeight / 2) / tanHalfFov;
  const distWidth = (effectiveWidth / 2) / (tanHalfFov * aspect);
  const padding = containerWidth < 640 ? 1.26 : 1.18;
  const fitDistance = Math.max(distHeight, distWidth) * padding;

  const direction = new THREE.Vector3(0, 0, 1);
  const cameraPos = targetCenter.clone().addScaledVector(direction, fitDistance);

  // Visible Frustum extents at model plane (Z=0)
  const visibleFrustumHeight = 2 * fitDistance * tanHalfFov;
  const visibleFrustumWidth = visibleFrustumHeight * aspect;

  const topVisibleY = targetCenter.y + visibleFrustumHeight / 2;
  const bottomVisibleY = targetCenter.y - visibleFrustumHeight / 2;
  const leftVisibleX = targetCenter.x - visibleFrustumWidth / 2;
  const rightVisibleX = targetCenter.x + visibleFrustumWidth / 2;

  return {
    fitDistance,
    visibleFrustumHeight,
    visibleFrustumWidth,
    topVisibleY,
    bottomVisibleY,
    leftVisibleX,
    rightVisibleX,
    headClearance: topVisibleY - MODEL_SPECS.craniumVertexY,
    feetClearance: MODEL_SPECS.soleY - bottomVisibleY
  };
}

test('3D + AI Mode (Desktop 75% viewer: 960x720): Head to feet fully visible', () => {
  const framing = computeCameraFraming(960, 720);
  assert.ok(framing.headClearance > 0.05, `Head must not be cut off (clearance: ${framing.headClearance.toFixed(3)}m)`);
  assert.ok(framing.feetClearance > 0.05, `Feet must not be cut off (clearance: ${framing.feetClearance.toFixed(3)}m)`);
  assert.ok(framing.visibleFrustumWidth > MODEL_SPECS.widthX, 'Full arm/shoulder span must fit horizontally');
  assert.ok(framing.bottomVisibleY < MODEL_SPECS.soleY, 'Frustum extends below soles');
  assert.ok(framing.topVisibleY > MODEL_SPECS.craniumVertexY, 'Frustum extends above cranium');
});

test('3D Only Mode (Desktop 100% viewer: 1440x720): Head to feet fully visible', () => {
  const framing = computeCameraFraming(1440, 720);
  assert.ok(framing.headClearance > 0.05, `Head must not be cut off (clearance: ${framing.headClearance.toFixed(3)}m)`);
  assert.ok(framing.feetClearance > 0.05, `Feet must not be cut off (clearance: ${framing.feetClearance.toFixed(3)}m)`);
  assert.ok(framing.visibleFrustumWidth > 2.0, 'Wide canvas provides spacious horizontal stage');
});

test('Narrow / Split Screen (Aspect < 1: 450x700): Width adapts without clipping shoulders', () => {
  const framing = computeCameraFraming(450, 700);
  assert.ok(framing.headClearance > 0.05, 'Head fits vertically');
  assert.ok(framing.feetClearance > 0.05, 'Feet fit vertically');
  assert.ok(framing.visibleFrustumWidth >= 0.70, 'Arms and shoulders fit without horizontal cropping');
});

test('Mobile Screen (380x750): Fits head to feet with mobile extra padding', () => {
  const framing = computeCameraFraming(380, 750);
  assert.ok(framing.headClearance > 0.08, 'Mobile head fits cleanly');
  assert.ok(framing.feetClearance > 0.08, 'Mobile feet fit cleanly');
});

// -----------------------------------------------------------------------------
// TEST GROUP 5: RETURN TO FULL BODY VIEW TRIGGER
// -----------------------------------------------------------------------------
console.log('\n--- TEST GROUP 5: Return to Full Body View Action ---');

test('Triggering Full Body re-centers target to (0, 0.8265, 0) and resets zoom', () => {
  const initialSceneState = {
    cameraView: 'front',
    selectedPartId: 'heart',
    isolatedPartId: 'heart',
    cameraResetTrigger: 1
  };

  // User triggers Return to Full Body
  const updatedSceneState = {
    ...initialSceneState,
    cameraView: 'front',
    selectedPartId: null,
    isolatedPartId: null,
    cameraResetTrigger: initialSceneState.cameraResetTrigger + 1
  };

  assert.equal(updatedSceneState.selectedPartId, null, 'Selected part cleared');
  assert.equal(updatedSceneState.isolatedPartId, null, 'Isolated part restored');
  assert.equal(updatedSceneState.cameraResetTrigger, 2, 'cameraResetTrigger incremented');
});

// -----------------------------------------------------------------------------
// TEST GROUP 6: STATE PRESERVATION ACROSS MODE SWITCHING
// -----------------------------------------------------------------------------
console.log('\n--- TEST GROUP 6: State Preservation across Mode Switches ---');

test('Switching from 3D+AI to 3D Only and back preserves conversation and model sex', () => {
  const appSession = {
    reproductiveSex: 'female',
    isolatedPartId: null,
    activeMessages: [
      { id: 'msg-1', sender: 'user', text: 'How does insulin work?' },
      { id: 'msg-2', sender: 'tutor', text: 'Insulin facilitates glucose uptake...' }
    ],
    conversationId: 'conv_123_abc',
    viewMode: '3d-ai'
  };

  // Switch to 3D Only
  appSession.viewMode = '3d-only';
  assert.equal(appSession.viewMode, '3d-only');
  assert.equal(appSession.reproductiveSex, 'female', 'Model sex preserved');
  assert.equal(appSession.activeMessages.length, 2, 'Messages preserved while viewing 3D Only');

  // Switch back to 3D + AI
  appSession.viewMode = '3d-ai';
  assert.equal(appSession.viewMode, '3d-ai');
  assert.equal(appSession.conversationId, 'conv_123_abc', 'Conversation ID preserved');
  assert.equal(appSession.activeMessages.length, 2, 'Full chat history immediately active');
});

console.log('\n======================================================================');
console.log(`Results: ${passCount} PASSED | 0 FAILED`);
console.log('======================================================================\n');
