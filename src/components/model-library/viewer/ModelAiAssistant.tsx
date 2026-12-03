import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Bot, User, RefreshCw, ChevronDown, ChevronUp, BookOpen } from 'lucide-react';
import type { BiologicalStructure, BiologicalHierarchyLevel } from '../../../data/biologicalLibrary/biologicalModelTypes';
import { apiUrl, parseJsonResponse } from '../../../utils/api';

interface ModelAiAssistantProps {
  modelId: string;
  modelName: string;
  category: string;
  selectedStructure: BiologicalStructure | null;
  hierarchyLevel: BiologicalHierarchyLevel;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'tutor';
  text: string;
  timestamp: string;
  citations?: string[];
}

export const ModelAiAssistant: React.FC<ModelAiAssistantProps> = ({
  modelId,
  modelName,
  category,
  selectedStructure,
  hierarchyLevel,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'tutor',
      text: `Hello! I am your AI Biology Tutor for **${modelName}** (${modelId}). Select any chamber, valve, or vessel in the 3D model, or ask me about its anatomical structure, blood flow, tissue histology, or clinical physiology!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      citations: ['BioSphere AI Scientific Knowledge Engine', 'Guyton & Hall Medical Physiology'],
    },
  ]);

  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  // Contextual prompt pills
  const promptPills = [
    selectedStructure
      ? `Explain the function of ${selectedStructure.name}`
      : modelId === 'BIO-002'
      ? 'Explain the 9 structures of a multipolar neuron and signal flow'
      : modelId === 'BIO-003'
      ? 'Explain the biconcave shape and hemoglobin transport in RBC'
      : modelId === 'BIO-004'
      ? 'Explain leukocyte categories and immune defense mechanisms'
      : modelId === 'BIO-005'
      ? 'What is the difference between the cerebrum and cerebellum?'
      : modelId === 'BIO-006'
      ? 'How does the flagellum and midpiece propel the sperm cell?'
      : modelId === 'BIO-007'
      ? 'What is the role of the zona pellucida and cortical reaction?'
      : modelId === 'BIO-008'
      ? 'Explain how the 3 right lobes and 2 left lobes facilitate alveolar gas exchange'
      : modelId === 'BIO-009'
      ? 'Explain the dual blood supply (Portal Vein 75% vs Hepatic Artery 25%)'
      : modelId === 'BIO-010'
      ? 'Explain how the 8 medullary pyramids and calyces collect filtered urine'
      : 'Explain the 4 cardiac chambers and blood flow direction',
    selectedStructure
      ? `What clinical conditions affect ${selectedStructure.name}?`
      : modelId === 'BIO-002'
      ? 'How does saltatory conduction work across the Nodes of Ranvier?'
      : modelId === 'BIO-003'
      ? 'What is the physiological basis of Sickle Cell Anemia?'
      : modelId === 'BIO-004'
      ? 'What happens during leukocytosis vs leukopenia?'
      : modelId === 'BIO-005'
      ? 'What does the hippocampus do in memory and learning?'
      : modelId === 'BIO-006'
      ? 'What is the function of the acrosome during fertilization?'
      : modelId === 'BIO-007'
      ? 'Which developmental stage does this secondary oocyte represent?'
      : modelId === 'BIO-008'
      ? 'What is the role of pulmonary surfactant secreted by Type II pneumocytes?'
      : modelId === 'BIO-009'
      ? 'How does the gallbladder concentrate bile and what is the role of CCK?'
      : modelId === 'BIO-010'
      ? 'Calculate Net Filtration Pressure (NFP) and explain GFR regulation'
      : 'What is the role of the SA node and pacemaker potentials?',
    hierarchyLevel === 'organ'
      ? modelId === 'BIO-002'
        ? 'What is the difference between Schwann cells and oligodendrocytes?'
        : modelId === 'BIO-005'
        ? 'Explain the vital life-support centers of the brainstem'
        : modelId === 'BIO-006'
        ? 'Why does the sperm midpiece contain dense spiral mitochondria?'
        : modelId === 'BIO-007'
        ? 'How does the oocyte prevent polyspermy upon sperm entry?'
        : modelId === 'BIO-008'
        ? 'Explain Boyle’s law and intrapleural pressure during inspiration'
        : modelId === 'BIO-009'
        ? 'Explain the Rappaport hepatic acinus (Zone 1 vs Zone 3 toxicity)'
        : modelId === 'BIO-010'
        ? 'How does the Loop of Henle countercurrent multiplier concentrate urine?'
        : 'What tissue types compose the cardiac wall?'
      : hierarchyLevel === 'tissue'
      ? modelId === 'BIO-002'
        ? 'Explain the role of astrocytes at the blood-brain barrier'
        : modelId === 'BIO-005'
        ? 'Explain the 6 cellular layers of the cerebral neocortex'
        : 'What is the function of intercalated discs?'
      : modelId === 'BIO-002'
      ? 'Why do neurons have abundant Nissl bodies in the soma?'
      : modelId === 'BIO-005'
      ? 'Explain Long-Term Potentiation (LTP) in pyramidal neurons'
      : 'Why do cardiomyocytes have ~40% mitochondrial volume?',
    'High-yield NEET exam questions on this model',
  ];

  const handleSendMessage = async (textToSend: string) => {
    const query = textToSend.trim();
    if (!query || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setLoading(true);

    try {
      const response = await fetch(apiUrl('/api/chat/ask'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          disciplineId: 'human_physiology',
          learningMode: 'exam',
          learningLevel: 'Advanced',
          history: messages.slice(-4).map((m) => ({
            role: m.sender === 'user' ? 'user' : 'model',
            content: m.text,
          })),
          context: {
            selectedModel: `${modelId} - ${modelName}`,
            modelCategory: category,
            selectedStructure: selectedStructure ? selectedStructure.name : 'Whole Organ View',
            selectedStructureScientific: selectedStructure?.scientificName,
            hierarchyLevel,
            clinicalNotes: selectedStructure?.clinicalNotes,
          },
        }),
      });

      const data = await parseJsonResponse<any>(response, '/api/chat/ask');
      if (!response.ok || !data?.success) {
        throw new Error(data?.error || `HTTP error ${response.status}`);
      }
      const tutorMsg: ChatMessage = {
        id: `tutor-${Date.now()}`,
        sender: 'tutor',
        text: data.text || 'I have analyzed your query based on authoritative medical biology curricula.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        citations: data.citations || ['BioSphere AI Scientific Knowledge Engine'],
      };

      setMessages((prev) => [...prev, tutorMsg]);
    } catch (err: any) {
      console.warn('[ModelAiAssistant] Fallback to local intelligence:', err);
      // Resilient educational response
      let fallbackText = `**${selectedStructure ? selectedStructure.name : modelName} Analysis**:\n\n`;
      if (selectedStructure) {
        fallbackText += `• **Scientific Term**: ${selectedStructure.scientificName}\n`;
        fallbackText += `• **Category**: ${selectedStructure.category}\n`;
        fallbackText += `• **Physiological Function**: ${selectedStructure.function}\n`;
        fallbackText += `• **Clinical / Exam Significance**: ${selectedStructure.clinicalNotes}\n\n`;
        if (selectedStructure.oxygenation && selectedStructure.oxygenation !== 'not_applicable') {
          fallbackText += `*Oxygenation status*: **${selectedStructure.oxygenation}** (${selectedStructure.circulationLoop} circulation).`;
        }
      } else if (modelId === 'BIO-002') {
        fallbackText += `The **multipolar neuron** is the primary electrically excitable signaling unit of the nervous system. Dendrites receive incoming post-synaptic potentials and channel graded potentials into the **soma (perikaryon)**. At the **axon hillock**, summated potentials trigger an action potential if threshold (-55 mV) is reached. The depolarization wave propagates along the **axon**, jumping rapidly from one **Node of Ranvier** to the next via saltatory conduction across insulated **myelin sheaths**, culminating at the **axon terminals** and **synaptic boutons** where neurotransmitters are exocytosed across the synaptic cleft.`;
      } else if (modelId === 'BIO-003') {
        fallbackText += `The **erythrocyte (RBC)** is a biconcave, anucleate cell packed with ~270 million hemoglobin tetramers. Its flexible spectrin-actin cytoskeleton enables passage through 3–4 μm capillary beds for optimal gas exchange.`;
      } else if (modelId === 'BIO-004') {
        fallbackText += `The **white blood cell (leukocyte)** provides vital defense against pathogens via phagocytosis, degranulation, and inflammatory signaling.`;
      } else if (modelId === 'BIO-005') {
        fallbackText += `The **Human Brain (Encephalon)** is the master computational organ of the central nervous system. The **cerebrum** coordinates voluntary motor commands, executive decision-making, sensory perception, and language across its frontal, parietal, temporal, and occipital lobes. The **cerebellum** fine-tunes motor coordination, precision, and equilibrium. The **brainstem (midbrain, pons, medulla oblongata)** houses essential autonomic cardiorespiratory rhythmicity centers, while deep limbic structures including the **hippocampus** and **amygdala** oversee memory consolidation and emotional salience.`;
      } else if (modelId === 'BIO-006') {
        fallbackText += `The **Human Sperm Cell (Spermatozoon)** is the specialized haploid male gamete. Its **head** carries 23 condensed chromosomes protected by the hydrolytic **acrosomal cap**. The **midpiece** is wrapped in a dense spiral of mitochondria providing continuous ATP for dynein motor protein walking in the 9+2 microtubule axoneme, powering propulsive **flagellar** motility through the female reproductive tract.`;
      } else if (modelId === 'BIO-007') {
        fallbackText += `The **Human Ovum (Secondary Oocyte)** is a haploid female gamete arrested at **Metaphase II of Meiosis II**, awaiting fertilization in the fallopian ampulla. Enclosed by the protective **corona radiata** and the thick glycoprotein **zona pellucida**, it houses a maternal **metaphase spindle** and subcortical **cortical granules** that trigger the polyspermy block upon sperm fusion.`;
      } else {
        fallbackText += `The **${modelName}** operates as a dual muscular pump. Deoxygenated blood returns from systemic circulation via the vena cava into the right atrium, passes into the right ventricle, and is ejected into the pulmonary trunk. Oxygenated blood from pulmonary veins enters the left atrium, moves to the thick-walled left ventricle, and is forcefully pumped into the systemic aorta.`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `tutor-${Date.now()}`,
          sender: 'tutor',
          text: fallbackText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          citations: ['BioSphere AI Local Curriculum Database'],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#080d1a] border-l border-cyan-950/50">
      {/* Header */}
      <div className="p-3 bg-[#0a1022] border-b border-cyan-950/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-500 to-teal-400 flex items-center justify-center text-slate-950 shadow-sm shadow-cyan-900">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
              Gemini AI Tutor
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-950/80 text-cyan-400 border border-cyan-800/60 font-mono">
                {hierarchyLevel.toUpperCase()}
              </span>
            </h3>
            <p className="text-[10px] text-slate-400 truncate max-w-[170px]">
              {selectedStructure ? selectedStructure.name : modelName}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-slate-400 hover:text-slate-200 p-1"
          title={isExpanded ? 'Collapse AI panel' : 'Expand AI panel'}
        >
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {isExpanded && (
        <>
          {/* Messages scroll area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'tutor' && (
                  <div className="w-6 h-6 rounded-full bg-cyan-950 border border-cyan-700/60 flex items-center justify-center text-cyan-400 shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-cyan-600 text-white rounded-br-none shadow-md shadow-cyan-950'
                      : 'bg-slate-900/90 text-slate-200 border border-slate-800 rounded-bl-none'
                  }`}
                >
                  <div className="whitespace-pre-line">{m.text}</div>

                  {m.citations && m.citations.length > 0 && (
                    <div className="mt-2 pt-1.5 border-t border-slate-800/80 flex items-center gap-1 text-[10px] text-cyan-400/80">
                      <BookOpen className="w-3 h-3 shrink-0" />
                      <span className="truncate">{m.citations[0]}</span>
                    </div>
                  )}

                  <div className="mt-1 text-[9px] text-slate-400 text-right">{m.timestamp}</div>
                </div>

                {m.sender === 'user' && (
                  <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-cyan-400 py-1">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Gemini is analyzing {selectedStructure?.name || modelName}...</span>
              </div>
            )}
          </div>

          {/* Prompt pills */}
          <div className="px-3 py-1.5 border-t border-slate-800/60 bg-[#090e1f] flex gap-1.5 overflow-x-auto no-scrollbar">
            {promptPills.map((pill, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(pill)}
                className="text-[10px] whitespace-nowrap px-2 py-1 rounded-full bg-slate-800/90 hover:bg-cyan-950 hover:text-cyan-300 border border-slate-700/70 hover:border-cyan-600/60 text-slate-300 transition-colors shrink-0"
              >
                {pill}
              </button>
            ))}
          </div>

          {/* Input box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputValue);
            }}
            className="p-2.5 bg-[#0a1022] border-t border-cyan-950/60 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={`Ask about ${selectedStructure?.name || modelName}...`}
              disabled={loading}
              className="flex-1 bg-slate-900/90 text-slate-100 text-xs rounded-lg px-3 py-2 border border-slate-800 focus:outline-none focus:border-cyan-500 placeholder-slate-500"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || loading}
              className="p-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-slate-950 font-bold transition-all shadow-md shadow-cyan-950"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </>
      )}
    </div>
  );
};
