import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Loader2,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import { useSimulationEngine } from '../engine/SimulationEngineContext';
import { ScientificMarkdown } from '../../common/ScientificMarkdown';
import type { LabAiCommand } from '../../../data/learningLab/learningLabTypes';
import { apiUrl, parseJsonResponse } from '../../../utils/api';

interface ChatEntry {
  id: string;
  sender: 'user' | 'tutor';
  text: string;
  timestamp: string;
  actionExecuted?: string;
  error?: string;
}

export const LabAiAssistantPanel: React.FC = () => {
  const {
    activeModule,
    activeLevel,
    breadcrumbs,
    selectedStructure,
    activeSimulation,
    activeStage,
    activeStageIndex,
    executeAiCommand
  } = useSimulationEngine();

  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatEntry[]>(() => [
    {
      id: 'welcome-1',
      sender: 'tutor',
      text:
        activeModule === 'cardiovascular'
          ? `Welcome to the **Blood Circulation 3D Learning Lab**! I am your BioSphere AI scientific tutor.\n\nExplore at **Organ**, **Tissue**, or **Cell** level. Try asking:\n- *"What is this tissue?"*\n- *"Show me the cells inside this tissue."*\n- *"Why do mature red blood cells lack a nucleus?"*`
          : `Welcome to the **Nervous System 3D Learning Lab**! I am your BioSphere AI scientific tutor.\n\nExplore at **Organ**, **Tissue**, **Cell**, or **Organelle** level. Try asking:\n- *"What are the parts of this neuron?"*\n- *"What is the difference between grey matter and white matter?"*\n- *"How does a synaptic transmission occur?"*`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Contextual Suggested Questions tailored to current Biological Level
  const suggestedQueries = React.useMemo(() => {
    if (activeModule === 'cardiovascular') {
      if (activeLevel === 'tissue') {
        return [
          'What is this tissue?',
          'Show me the cells inside this tissue.',
          'Explain the 3 layers of the arterial wall (Intima, Media, Adventitia)',
          'What is the function of intercalated discs in cardiac muscle?'
        ];
      }
      if (activeLevel === 'cell') {
        return [
          'Why do mature red blood cells lack a nucleus?',
          'Explain the differences between the 5 white blood cell types',
          'What are myofibrils and sarcomeres inside a cardiomyocyte?',
          'How does liquid plasma differ from cellular blood components?'
        ];
      }
      // Organ level
      return [
        selectedStructure
          ? `Why is ${selectedStructure.name} essential for blood circulation?`
          : 'Why does the left ventricle have thicker walls than the right?',
        'Show me the cells inside this tissue.',
        'Show pulmonary circulation',
        'Trace a drop of blood through the heart'
      ];
    } else {
      // Nervous system
      if (activeLevel === 'tissue') {
        return [
          'What is the difference between grey matter and white matter?',
          'Show me the cells inside this tissue.',
          'How does the peripheral nerve cross-section protect axons?',
          'What are synaptic structures in the neuropil?'
        ];
      }
      if (activeLevel === 'cell') {
        return [
          'What are the parts of this neuron?',
          'How do astrocytes support neurons at the blood-brain barrier?',
          'Explain myelin production by Schwann cells vs Oligodendrocytes',
          'What happens in the synaptic cleft during signal transmission?'
        ];
      }
      if (activeLevel === 'organelle') {
        return [
          'What organelles are present in an animal cell?',
          'How do mitochondria generate ATP in neuronal synapses?',
          'What is the role of the Golgi apparatus in neurotransmitter packaging?',
          'Explain the nuclear envelope and nucleolus structure'
        ];
      }
      // Organ level
      return [
        selectedStructure
          ? `Explain the functional role of ${selectedStructure.name}`
          : 'What are the main functions of the cerebral cortex lobes?',
        'What are the parts of this neuron?',
        'How does an action potential travel down the spinal cord?',
        'What are the components of the brainstem?'
      ];
    }
  }, [activeModule, activeLevel, selectedStructure]);

  // Parse structured AI commands from response text & natural language heuristics
  const parseAndExecuteCommands = (rawText: string, userQuery?: string): { cleanedText: string; executedAction?: string } => {
    // 1. Regex looking for explicit command: ```ai_command ... ``` or JSON block {"action": "..."}
    const commandRegex = /```(?:json|ai_command)?\s*(\{\s*"action":\s*"[A-Z_]+"[^}]*\})\s*```/i;
    const match = rawText.match(commandRegex);

    if (match && match[1]) {
      try {
        const cmdObj = JSON.parse(match[1]) as LabAiCommand;
        const success = executeAiCommand(cmdObj);
        const actionLabel = success ? `Executed 3D action: ${cmdObj.action}` : undefined;
        const cleaned = rawText.replace(commandRegex, '').trim();
        return { cleanedText: cleaned, executedAction: actionLabel };
      } catch (err) {
        console.warn('[Lab AI Command Parse Error]:', err);
      }
    }

    // 2. Natural language triggers from user query or AI response
    const combined = `${userQuery || ''} ${rawText}`.toLowerCase();

    // Trigger: "Show me the cells inside this tissue" / "switch to cell level"
    if (
      combined.includes('show me the cells') ||
      combined.includes('cells inside this tissue') ||
      combined.includes('switch to cell level') ||
      combined.includes('explore cell level') ||
      combined.includes('go to cell level')
    ) {
      executeAiCommand({ action: 'SELECT_LEVEL', targetLevel: 'cell' });
      return { cleanedText: rawText, executedAction: 'Switched to Cell Level Exploration' };
    }

    // Trigger: "What are the parts of this neuron"
    if (combined.includes('parts of this neuron') || combined.includes('parts of the neuron')) {
      if (activeLevel !== 'cell') {
        executeAiCommand({ action: 'SELECT_LEVEL', targetLevel: 'cell', targetId: 'multipolar_neuron' });
      }
      executeAiCommand({ action: 'SELECT_STRUCTURE', targetId: 'multipolar_neuron' });
      return { cleanedText: rawText, executedAction: 'Highlighted Multipolar Neuron Architecture' };
    }

    // Trigger: "Show tissue level"
    if (
      combined.includes('show tissue level') ||
      combined.includes('switch to tissue level') ||
      combined.includes('explore tissue level')
    ) {
      executeAiCommand({ action: 'SELECT_LEVEL', targetLevel: 'tissue' });
      return { cleanedText: rawText, executedAction: 'Switched to Tissue Level Exploration' };
    }

    // Trigger: "Show organ level" / "back to heart" / "back to brain"
    if (
      combined.includes('show organ level') ||
      combined.includes('back to organ') ||
      combined.includes('back to heart') ||
      combined.includes('back to brain')
    ) {
      executeAiCommand({ action: 'SELECT_LEVEL', targetLevel: 'organ' });
      return { cleanedText: rawText, executedAction: 'Returned to Organ Level' };
    }

    // Trigger: "Pulmonary circulation simulation"
    if (combined.includes('pulmonary circulation') && combined.includes('starting simulation')) {
      executeAiCommand({ action: 'START_SIMULATION' });
      return { cleanedText: rawText, executedAction: 'Started Pulmonary Circulation Simulation' };
    }

    return { cleanedText: rawText };
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputQuery).trim();
    if (!query || loading) return;

    // Check immediate client-side intent for instant 3D responsiveness
    const lowerQuery = query.toLowerCase();
    if (lowerQuery.includes('show me the cells') || lowerQuery.includes('cells inside this tissue')) {
      executeAiCommand({ action: 'SELECT_LEVEL', targetLevel: 'cell' });
    } else if (lowerQuery.includes('parts of this neuron')) {
      if (activeLevel !== 'cell') {
        executeAiCommand({ action: 'SELECT_LEVEL', targetLevel: 'cell', targetId: 'multipolar_neuron' });
      }
      executeAiCommand({ action: 'SELECT_STRUCTURE', targetId: 'multipolar_neuron' });
    }

    const userMessage: ChatEntry = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputQuery('');
    setLoading(true);

    try {
      // Build rich multi-level 3D Lab context payload
      const labContext = {
        learningLabModule: activeModule,
        currentBiologicalLevel: activeLevel,
        selectedStructureId: selectedStructure?.id,
        selectedStructureName: selectedStructure?.name,
        selectedStructureCategory: selectedStructure?.category,
        breadcrumbs: breadcrumbs.map(b => `${b.level.toUpperCase()}: ${b.label}`),
        activeSimulationTitle: activeSimulation?.title,
        activeSimulationId: activeSimulation?.id,
        currentStageIndex: activeStageIndex,
        currentStageTitle: activeStage?.title,
        allowedCommands: [
          'SELECT_LEVEL',
          'SELECT_STRUCTURE',
          'ISOLATE_STRUCTURE',
          'FOCUS_CAMERA',
          'START_SIMULATION',
          'PAUSE_SIMULATION',
          'RESTART_SIMULATION',
          'SELECT_SIMULATION_STAGE'
        ]
      };

      // Query existing backend Gemini AI API endpoint (/api/chat/ask)
      const res = await fetch(apiUrl('/api/chat/ask'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          disciplineId: activeModule === 'cardiovascular' ? 'hematology' : 'neuroscience',
          learningMode: 'deep',
          context: labContext,
          history: messages.slice(-6).map(m => ({
            sender: m.sender,
            text: m.text
          }))
        })
      });

      const data = await parseJsonResponse<any>(res, '/api/chat/ask').catch((parseErr) => {
        if (!res.ok) return null;
        throw parseErr;
      });

      if (res.ok && data?.success && data?.text) {
        const { cleanedText, executedAction } = parseAndExecuteCommands(data.text, query);

        const tutorMessage: ChatEntry = {
          id: data.id || `tutor-${Date.now()}`,
          sender: 'tutor',
          text: cleanedText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actionExecuted: executedAction
        };

        setMessages(prev => [...prev, tutorMessage]);
      } else {
        throw new Error(data?.error || `Gemini AI service returned status ${res.status}`);
      }
    } catch (err: any) {
      console.error('[Lab AI Assistant Error]:', err);
      const errorMessage: ChatEntry = {
        id: `err-${Date.now()}`,
        sender: 'tutor',
        text: `Unable to complete AI inquiry: ${err.message || 'Upstream service error'}. Please verify server connection.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        error: err.message
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#070b16]">
      {/* Active 3D Context Bar */}
      <div className="p-2.5 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-300">
        <div className="flex items-center gap-1.5 truncate">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span className="text-slate-400">Context:</span>
          <span className="text-cyan-300 font-bold truncate">
            {selectedStructure ? selectedStructure.name : 'Full System'}
          </span>
          <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-cyan-950/70 border border-cyan-500/40 text-cyan-300 shrink-0">
            {activeLevel}
          </span>
        </div>

        <div className="text-[10px] text-slate-400 shrink-0">
          Stage {activeStageIndex + 1}/{activeSimulation?.stages.length || 1}
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3.5">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[92%] rounded-2xl p-3 text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-gradient-to-r from-cyan-600 to-teal-600 text-white shadow-md rounded-br-none'
                  : 'bg-slate-900/90 border border-slate-800 text-slate-200 rounded-bl-none shadow-md'
              }`}
            >
              {msg.sender === 'tutor' ? (
                <ScientificMarkdown content={msg.text} />
              ) : (
                <p>{msg.text}</p>
              )}

              {/* Action executed indicator tag */}
              {msg.actionExecuted && (
                <div className="mt-2 pt-2 border-t border-slate-800 flex items-center gap-1.5 text-[11px] font-mono text-emerald-400">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  <span>{msg.actionExecuted}</span>
                </div>
              )}
            </div>

            <span className="text-[10px] font-mono text-slate-500 mt-1 px-1">
              {msg.timestamp}
            </span>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 text-xs text-cyan-300">
            <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
            <span>Analyzing biological structures with Gemini AI...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions Pills */}
      <div className="p-2 border-t border-slate-800/70 bg-slate-950/50">
        <div className="text-[10px] font-mono uppercase text-slate-400 font-bold mb-1.5 px-1 flex items-center gap-1">
          <HelpCircle className="w-3 h-3 text-cyan-400" />
          <span>Recommended Questions</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {suggestedQueries.slice(0, 2).map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q)}
              className="text-[11px] text-left px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 border border-slate-700/80 transition truncate max-w-full"
            >
              "{q}"
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <form
        onSubmit={e => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-2.5 bg-slate-950 border-t border-slate-800/80 flex items-center gap-2"
      >
        <input
          type="text"
          value={inputQuery}
          onChange={e => setInputQuery(e.target.value)}
          placeholder={`Ask Gemini about ${selectedStructure?.name || 'this 3D module'}...`}
          disabled={loading}
          className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
        />

        <button
          type="submit"
          disabled={loading || !inputQuery.trim()}
          className="p-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 text-slate-950 font-bold hover:shadow-lg hover:shadow-cyan-500/20 disabled:opacity-50 transition"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
