import React, { useRef, useMemo, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useValidatedGLTF } from '../../../utils/glbLoader';
import * as THREE from 'three';
import { useSimulationEngine } from '../engine/SimulationEngineContext';
import type { AnatomicalStructure } from '../../../data/learningLab/learningLabTypes';

// -----------------------------------------------------------------------------
// 1. NIH 3D MULTIPOLAR NEURON MODEL (3DPX-015796)
// -----------------------------------------------------------------------------
export const NihNeuronModel: React.FC<{
  isSelected: boolean;
  onClick: (e: any) => void;
}> = ({ isSelected, onClick }) => {
  const { scene } = useValidatedGLTF('/models/learning-lab/neuron-nih3d.glb');
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() * 0.3;
    groupRef.current.rotation.y = Math.sin(t) * 0.08;
  });

  return (
    <group position={[0, 0, 0]} onClick={onClick}>
      <group
        ref={groupRef}
        position={[0, 0, 0]}
        scale={[0.085, 0.085, 0.085]}
      >
        <primitive object={scene} />
      </group>
      {isSelected && (
        <Html position={[0, 1.2, 0]} center pointerEvents="none">
          <div className="bg-cyan-500/90 text-slate-950 font-bold px-3 py-1 rounded-full text-xs shadow-xl border border-white/40 whitespace-nowrap">
            NIH 3D Multipolar Neuron (3DPX-015796)
          </div>
        </Html>
      )}
    </group>
  );
};

// -----------------------------------------------------------------------------
// 2. DETAILED SELECTABLE NEURON ANATOMY
// (Dendrites, Soma, Nucleus, Hillock, Axon, Myelin, Nodes, Terminals, Synapse)
// -----------------------------------------------------------------------------
export const DetailedNeuronParts: React.FC<{
  selectedStructureId?: string;
  onSelect: (id: string) => void;
}> = ({ selectedStructureId, onSelect }) => {
  const signalRef = useRef<THREE.Mesh>(null);

  // Saltatory action potential propagation along axon from hillock to terminals
  useFrame(({ clock }) => {
    if (!signalRef.current) return;
    const t = (clock.getElapsedTime() * 2.5) % 1.0;
    signalRef.current.position.x = -0.3 + t * 2.7;
    const scale = 1.0 + Math.sin(t * Math.PI * 4) * 0.3;
    signalRef.current.scale.setScalar(scale);
  });

  return (
    <group position={[0, 0, 0]}>
      {/* 1. DENDRITES (Receptive branching tree) */}
      <group
        position={[-1.6, 0.5, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('dendrites');
        }}
      >
        {selectedStructureId === 'dendrites' && (
          <Html position={[0, 0.8, 0]} center pointerEvents="none">
            <div className="px-2.5 py-1 rounded-full text-xs font-bold shadow-lg border bg-purple-500 text-slate-950 border-white whitespace-nowrap">
              Dendrites & Synaptic Spines
            </div>
          </Html>
        )}
        {[-0.4, -0.2, 0.2, 0.4].map((angle, i) => (
          <mesh key={`dendrite-${i}`} position={[-0.3, i * 0.2 - 0.3, 0]} rotation={[0, 0, angle * 1.5]}>
            <cylinderGeometry args={[0.03, 0.06, 0.8, 12]} />
            <meshStandardMaterial
              color={selectedStructureId === 'dendrites' ? '#c084fc' : '#a855f7'}
              emissive={selectedStructureId === 'dendrites' ? '#9333ea' : '#000000'}
              emissiveIntensity={0.5}
            />
          </mesh>
        ))}
      </group>

      {/* 2. SOMA / CELL BODY */}
      <group
        position={[-0.8, 0.1, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('neuron_soma');
        }}
      >
        <mesh>
          <sphereGeometry args={[0.45, 24, 24]} />
          <meshStandardMaterial
            color={selectedStructureId === 'neuron_soma' ? '#a78bfa' : '#8b5cf6'}
            roughness={0.3}
            emissive={selectedStructureId === 'neuron_soma' ? '#7c3aed' : '#000000'}
            emissiveIntensity={0.4}
          />
        </mesh>
        {selectedStructureId === 'neuron_soma' && (
          <Html position={[0, 0.65, 0]} center pointerEvents="none">
            <div className="px-2.5 py-1 rounded-full text-xs font-bold shadow-lg border bg-violet-500 text-slate-950 border-white whitespace-nowrap">
              Soma (Cell Body)
            </div>
          </Html>
        )}

        {/* 3. NUCLEUS (Internal genetic governor) */}
        <mesh
          position={[0, 0, 0.05]}
          onClick={(e) => {
            e.stopPropagation();
            onSelect('neuron_nucleus');
          }}
        >
          <sphereGeometry args={[0.22, 16, 16]} />
          <meshStandardMaterial
            color={selectedStructureId === 'neuron_nucleus' ? '#f43f5e' : '#e11d48'}
            emissive={selectedStructureId === 'neuron_nucleus' ? '#be123c' : '#000000'}
            emissiveIntensity={0.6}
          />
        </mesh>
      </group>

      {/* 4. AXON HILLOCK (Action potential trigger zone) */}
      <group
        position={[-0.32, 0.08, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('axon_hillock');
        }}
      >
        <mesh rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.22, 0.35, 16]} />
          <meshStandardMaterial
            color={selectedStructureId === 'axon_hillock' ? '#fbbf24' : '#f59e0b'}
            emissive={selectedStructureId === 'axon_hillock' ? '#d97706' : '#000000'}
            emissiveIntensity={0.5}
          />
        </mesh>
        {selectedStructureId === 'axon_hillock' && (
          <Html position={[0, 0.45, 0]} center pointerEvents="none">
            <div className="px-2.5 py-1 rounded-full text-xs font-bold shadow-lg border bg-amber-500 text-slate-950 border-white whitespace-nowrap">
              Axon Hillock (Trigger Zone)
            </div>
          </Html>
        )}
      </group>

      {/* 5. AXON (Conducting nerve fiber core) */}
      <group
        position={[1.0, 0.05, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('axon');
        }}
      >
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.06, 0.06, 2.7, 16]} />
          <meshStandardMaterial
            color={selectedStructureId === 'axon' ? '#38bdf8' : '#0284c7'}
            roughness={0.2}
            emissive={selectedStructureId === 'axon' ? '#0369a1' : '#000000'}
            emissiveIntensity={0.4}
          />
        </mesh>
        {selectedStructureId === 'axon' && (
          <Html position={[0, 0.4, 0]} center pointerEvents="none">
            <div className="px-2.5 py-1 rounded-full text-xs font-bold shadow-lg border bg-sky-500 text-slate-950 border-white whitespace-nowrap">
              Axon Core
            </div>
          </Html>
        )}
      </group>

      {/* 6. MYELIN SHEATH SEGMENTS (Insulating glial wrappings) */}
      {[0.0, 0.65, 1.3, 1.95].map((x, idx) => (
        <group
          key={`myelin-${idx}`}
          position={[x, 0.05, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelect('myelin_sheath');
          }}
        >
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.16, 0.42, 12, 16]} />
            <meshStandardMaterial
              color={selectedStructureId === 'myelin_sheath' ? '#fde047' : '#eab308'}
              roughness={0.3}
              emissive={selectedStructureId === 'myelin_sheath' ? '#ca8a04' : '#000000'}
              emissiveIntensity={0.35}
            />
          </mesh>
          {selectedStructureId === 'myelin_sheath' && idx === 1 && (
            <Html position={[0, 0.35, 0]} center pointerEvents="none">
              <div className="px-2.5 py-1 rounded-full text-xs font-bold shadow-lg border bg-yellow-400 text-slate-950 border-white whitespace-nowrap">
                Myelin Sheath (Schwann / Oligodendrocyte)
              </div>
            </Html>
          )}
        </group>
      ))}

      {/* 7. NODES OF RANVIER (Unmyelinated ion channel gaps) */}
      {[0.32, 0.98, 1.63].map((x, idx) => (
        <group
          key={`node-${idx}`}
          position={[x, 0.05, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelect('nodes_of_ranvier');
          }}
        >
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.075, 0.075, 0.1, 16]} />
            <meshStandardMaterial
              color="#ef4444"
              emissive="#dc2626"
              emissiveIntensity={0.8}
            />
          </mesh>
          {selectedStructureId === 'nodes_of_ranvier' && idx === 1 && (
            <Html position={[0, -0.3, 0]} center pointerEvents="none">
              <div className="px-2.5 py-1 rounded-full text-xs font-bold shadow-lg border bg-rose-500 text-white border-white whitespace-nowrap">
                Node of Ranvier (Nav1.6 Clusters)
              </div>
            </Html>
          )}
        </group>
      ))}

      {/* Saltatory conduction action potential packet */}
      <mesh ref={signalRef} position={[-0.3, 0.05, 0]}>
        <sphereGeometry args={[0.09, 14, 14]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* 8. AXON TERMINALS & SYNAPTIC BOUTONS */}
      <group
        position={[2.4, 0.05, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('axon_terminals');
        }}
      >
        {(selectedStructureId === 'axon_terminals' || selectedStructureId === 'synapse') && (
          <Html position={[0, 0.7, 0]} center pointerEvents="none">
            <div className="px-2.5 py-1 rounded-full text-xs font-bold shadow-lg border bg-emerald-500 text-slate-950 border-white whitespace-nowrap">
              Axon Terminals & Synapse
            </div>
          </Html>
        )}
        {[-0.2, 0.2].map((y, i) => (
          <mesh key={`bouton-${i}`} position={[0.2, y, 0]}>
            <sphereGeometry args={[0.13, 16, 16]} />
            <meshStandardMaterial
              color={selectedStructureId === 'axon_terminals' ? '#6ee7b7' : '#10b981'}
              emissive="#059669"
              emissiveIntensity={0.4}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// -----------------------------------------------------------------------------
// 3. HIGH-FIDELITY 3D SYNAPSE MODEL
// (Presynaptic bouton, synaptic vesicles, neurotransmitters, cleft, receptors)
// -----------------------------------------------------------------------------
export const HighFidelitySynapse3D: React.FC<{
  onSelect: (id: string) => void;
}> = ({ onSelect }) => {
  const vesiclesRef = useRef<THREE.Group>(null);
  const neurotransmitterRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const ntCount = 36;

  // Neurotransmitter diffusion animation across the 20nm synaptic cleft
  useFrame(({ clock }) => {
    if (!neurotransmitterRef.current) return;
    const t = clock.getElapsedTime() * 1.8;

    for (let i = 0; i < ntCount; i++) {
      const progress = ((t * 0.4 + i / ntCount) % 1.0);
      // Diffuses from presynaptic active zone (y = 0.5) to postsynaptic membrane (y = -0.5)
      const y = 0.45 - progress * 0.9;
      const spreadX = Math.sin(i * 1.7) * (0.1 + progress * 0.6);
      const spreadZ = Math.cos(i * 2.3) * (0.1 + progress * 0.6);

      dummy.position.set(spreadX, y, spreadZ);
      dummy.scale.setScalar(0.035 * (1.0 - progress * 0.3));
      dummy.updateMatrix();
      neurotransmitterRef.current.setMatrixAt(i, dummy.matrix);
    }
    neurotransmitterRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group position={[0, 0, 0]}>
      {/* 1. Presynaptic Axon Terminal (Top Bouton) */}
      <group
        position={[0, 1.2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('axon_terminals');
        }}
      >
        <mesh>
          <sphereGeometry args={[1.1, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial
            color="#059669"
            roughness={0.3}
            transparent
            opacity={0.88}
            side={THREE.DoubleSide}
          />
        </mesh>
        <Html position={[0, 0.8, 0]} center pointerEvents="none">
          <div className="bg-emerald-950/90 border border-emerald-400 text-emerald-100 px-2.5 py-1 rounded-full text-xs font-bold shadow-lg whitespace-nowrap">
            Presynaptic Axon Terminal (Bouton)
          </div>
        </Html>

        {/* Synaptic Vesicles Clusters inside Bouton */}
        <group ref={vesiclesRef} position={[0, -0.4, 0]}>
          {[
            [-0.3, 0.3, -0.2],
            [0.2, 0.4, 0.1],
            [-0.1, 0.2, 0.3],
            [0.3, 0.1, -0.2],
            [-0.2, 0.1, -0.1],
            [0.0, 0.05, 0.15],
            [-0.15, -0.05, 0.0],
            [0.15, -0.05, -0.1]
          ].map((pos, i) => (
            <mesh key={`vesicle-${i}`} position={pos as [number, number, number]}>
              <sphereGeometry args={[0.08, 14, 14]} />
              <meshStandardMaterial
                color="#facc15"
                emissive="#eab308"
                emissiveIntensity={0.5}
                roughness={0.25}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* 2. Synaptic Cleft (20nm intercellular gap) */}
      <group
        position={[0, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('synaptic_cleft');
        }}
      >
        {/* Invisible interactive plane */}
        <mesh>
          <cylinderGeometry args={[1.2, 1.2, 0.8, 24]} />
          <meshStandardMaterial transparent opacity={0.08} color="#38bdf8" />
        </mesh>
        <Html position={[1.4, 0, 0]} center pointerEvents="none">
          <div className="bg-cyan-950/90 border border-cyan-400 text-cyan-200 px-2 py-0.5 rounded text-[11px] font-mono whitespace-nowrap">
            20nm Synaptic Cleft
          </div>
        </Html>
      </group>

      {/* 3. Neurotransmitter Molecules (Diffusing across cleft) */}
      <instancedMesh ref={neurotransmitterRef} args={[undefined, undefined, ntCount]}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.8} />
      </instancedMesh>

      {/* 4. Postsynaptic Membrane & Receptors (Bottom) */}
      <group
        position={[0, -1.1, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('postsynaptic_receptors');
        }}
      >
        <mesh>
          <cylinderGeometry args={[1.3, 1.3, 0.25, 32]} />
          <meshStandardMaterial color="#4338ca" roughness={0.4} />
        </mesh>
        <Html position={[0, -0.5, 0]} center pointerEvents="none">
          <div className="bg-indigo-950/90 border border-indigo-400 text-indigo-100 px-2.5 py-1 rounded-full text-xs font-bold shadow-lg whitespace-nowrap">
            Postsynaptic Density & Ion Channels
          </div>
        </Html>

        {/* Ligand-Gated Ion Channel Receptors Embedded in Membrane */}
        {[
          [-0.6, 0.15, -0.3],
          [-0.2, 0.15, 0.4],
          [0.3, 0.15, -0.2],
          [0.7, 0.15, 0.2],
          [0.0, 0.15, -0.5]
        ].map((pos, i) => (
          <group key={`rec-${i}`} position={pos as [number, number, number]}>
            <mesh>
              <cylinderGeometry args={[0.07, 0.08, 0.2, 12]} />
              <meshStandardMaterial
                color="#ec4899"
                emissive="#db2777"
                emissiveIntensity={0.6}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

// -----------------------------------------------------------------------------
// 4. NEUROGLIA CELLS (Astrocyte, Oligodendrocyte, Schwann, Microglia, Ependymal)
// -----------------------------------------------------------------------------
export const NeurogliaModels: React.FC<{
  selectedStructureId?: string;
  onSelect: (id: string) => void;
}> = ({ selectedStructureId, onSelect }) => {
  return (
    <group position={[0, -1.8, 0]}>
      {/* ASTROCYTE (Blood-Brain Barrier End-Feet) */}
      <group
        position={[-1.8, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('astrocyte');
        }}
      >
        {selectedStructureId === 'astrocyte' && (
          <Html position={[0, 0.7, 0]} center pointerEvents="none">
            <div className="px-2.5 py-1 rounded-full text-xs font-bold shadow-lg border bg-amber-500 text-slate-950 border-white whitespace-nowrap">
              Astrocyte (BBB End-Feet)
            </div>
          </Html>
        )}
        <mesh>
          <sphereGeometry args={[0.22, 16, 16]} />
          <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.3} />
        </mesh>
        {[0, 1.0, 2.0, 3.0, 4.0, 5.0].map((angle, i) => (
          <mesh key={`proc-${i}`} position={[Math.cos(angle) * 0.35, Math.sin(angle) * 0.35, 0]} rotation={[0, 0, angle]}>
            <cylinderGeometry args={[0.02, 0.04, 0.45, 8]} />
            <meshStandardMaterial color="#fbbf24" />
          </mesh>
        ))}
      </group>

      {/* OLIGODENDROCYTE (CNS Myelination) */}
      <group
        position={[-0.4, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('oligodendrocyte');
        }}
      >
        {selectedStructureId === 'oligodendrocyte' && (
          <Html position={[0, 0.7, 0]} center pointerEvents="none">
            <div className="px-2.5 py-1 rounded-full text-xs font-bold shadow-lg border bg-cyan-500 text-slate-950 border-white whitespace-nowrap">
              Oligodendrocyte (CNS)
            </div>
          </Html>
        )}
        <mesh>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial color="#06b6d4" emissive="#0891b2" emissiveIntensity={0.3} />
        </mesh>
      </group>

      {/* SCHWANN CELL (PNS Myelination) */}
      <group
        position={[0.8, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('schwann_cell');
        }}
      >
        {selectedStructureId === 'schwann_cell' && (
          <Html position={[0, 0.7, 0]} center pointerEvents="none">
            <div className="px-2.5 py-1 rounded-full text-xs font-bold shadow-lg border bg-emerald-500 text-slate-950 border-white whitespace-nowrap">
              Schwann Cell (PNS)
            </div>
          </Html>
        )}
        <mesh>
          <capsuleGeometry args={[0.16, 0.5, 12, 16]} />
          <meshStandardMaterial color="#10b981" emissive="#059669" emissiveIntensity={0.3} />
        </mesh>
      </group>

      {/* MICROGLIA (Resident Immune Macrophage) */}
      <group
        position={[2.0, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('microglia');
        }}
      >
        {selectedStructureId === 'microglia' && (
          <Html position={[0, 0.7, 0]} center pointerEvents="none">
            <div className="px-2.5 py-1 rounded-full text-xs font-bold shadow-lg border bg-pink-500 text-slate-950 border-white whitespace-nowrap">
              Microglia (Immune Defense)
            </div>
          </Html>
        )}
        <mesh>
          <sphereGeometry args={[0.18, 16, 16]} />
          <meshStandardMaterial color="#ec4899" emissive="#db2777" emissiveIntensity={0.3} />
        </mesh>
      </group>
    </group>
  );
};

// -----------------------------------------------------------------------------
// 5. NIH 3D ANIMAL CELL (Organelle Level)
// -----------------------------------------------------------------------------
export const NihAnimalCellOrganellesModel: React.FC<{
  onClick: (e: any) => void;
}> = ({ onClick }) => {
  const { scene } = useValidatedGLTF('/models/learning-lab/animal_cell-nih3d.glb');
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() * 0.25;
    groupRef.current.rotation.y = t * 0.35;
  });

  return (
    <group
      ref={groupRef}
      position={[0, 0, 0]}
      scale={[0.075, 0.075, 0.075]}
      onClick={onClick}
    >
      <primitive object={scene} />
      <Html position={[0, 1.8, 0]} center distanceFactor={8} pointerEvents="none">
        <div className="bg-purple-950/85 border border-purple-400/60 backdrop-blur-md px-3 py-1 rounded-full text-xs text-purple-200 font-medium shadow-lg pointer-events-none whitespace-nowrap">
          NIH 3D Eukaryotic Cell: Nucleus, Mitochondria, ER, Golgi
        </div>
      </Html>
    </group>
  );
};

// -----------------------------------------------------------------------------
// MASTER NERVOUS CELL SCENE
// -----------------------------------------------------------------------------
export const NervousCellScene: React.FC = () => {
  const {
    activeLevel,
    structures,
    selectedStructure,
    selectStructure
  } = useSimulationEngine();

  const handleSelectById = (id: string) => {
    const s = structures.find((item) => item.id === id);
    if (s) {
      selectStructure(s);
    } else {
      const genericStructure: AnatomicalStructure = {
        id,
        name: id.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        scientificName: id,
        category: 'Neuron Anatomy',
        system: 'nervous' as const,
        biologicalLevel: 'cell' as const,
        location: 'Neuronal Membrane & Cytoplasm',
        description: 'Specialized functional structure of the human neuron.',
        anatomy: 'Microscopic cellular component supporting action potentials and synaptic transmission.',
        functionDescription: 'Transmits electrochemical signals across neural pathways.',
        connections: ['dendrites', 'axon_hillock', 'axon', 'synapse'],
        color: '#a855f7',
        cameraPosition: [0, 0.2, 3.8],
        cameraTarget: [0, 0, 0],
        meshType: 'neuron_mesh',
        tags: ['neuron', 'cell_level']
      };
      selectStructure(genericStructure);
    }
  };

  // If viewing organelle level, render the official NIH 3D Animal Cell model with organelles
  if (activeLevel === 'organelle' || selectedStructure?.id === 'animal_cell_organelles') {
    return (
      <Suspense fallback={null}>
        <NihAnimalCellOrganellesModel
          onClick={(e) => {
            e.stopPropagation();
            handleSelectById('animal_cell_organelles');
          }}
        />
      </Suspense>
    );
  }

  // If student is inspecting the Synapse specifically
  const isSynapseView =
    selectedStructure?.id === 'synapse' ||
    selectedStructure?.id === 'synaptic_cleft' ||
    selectedStructure?.id === 'postsynaptic_receptors';

  if (isSynapseView) {
    return (
      <group position={[0, 0, 0]}>
        <HighFidelitySynapse3D onSelect={handleSelectById} />
      </group>
    );
  }

  return (
    <group position={[0, 0, 0]}>
      {/* 1. Official NIH 3D Multipolar Neuron Model */}
      <Suspense fallback={null}>
        <NihNeuronModel
          isSelected={selectedStructure?.id === 'multipolar_neuron'}
          onClick={(e) => {
            e.stopPropagation();
            handleSelectById('multipolar_neuron');
          }}
        />
      </Suspense>

      {/* 2. Detailed Selectable Anatomical Components (Dendrites, Soma, Axon, Nodes, Terminals) */}
      <DetailedNeuronParts
        selectedStructureId={selectedStructure?.id}
        onSelect={handleSelectById}
      />

      {/* 3. Neuroglia Supporting Cells (Astrocyte, Oligodendrocyte, Schwann, Microglia) */}
      <NeurogliaModels
        selectedStructureId={selectedStructure?.id}
        onSelect={handleSelectById}
      />
    </group>
  );
};
