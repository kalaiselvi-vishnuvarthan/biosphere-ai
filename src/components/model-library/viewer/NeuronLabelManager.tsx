import React, { useState } from 'react';
import {
  Tag,
  Plus,
  Trash2,
  Edit2,
  Eye,
  EyeOff,
  RotateCcw,
  Check,
  X,
  Target
} from 'lucide-react';
import type { Neuron3DLabel } from '../../../data/biologicalLibrary/models/bio002NeuronLabels';
import { NEURON_STRUCTURES } from '../../../data/biologicalLibrary/models/bio002NeuronData';
import type { BiologicalStructure } from '../../../data/biologicalLibrary/biologicalModelTypes';

interface NeuronLabelManagerProps {
  labels: Neuron3DLabel[];
  onLabelsChange: (labels: Neuron3DLabel[]) => void;
  onResetDefaults: () => void;
  selectedStructure: BiologicalStructure | null;
  onSelectStructure: (structure: BiologicalStructure | null) => void;
  activeLabelId: string | null;
  onSelectLabel: (label: Neuron3DLabel | null) => void;
}

export const NeuronLabelManager: React.FC<NeuronLabelManagerProps> = ({
  labels,
  onLabelsChange,
  onResetDefaults,
  selectedStructure,
  onSelectStructure,
  activeLabelId,
  onSelectLabel,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingLabelId, setEditingLabelId] = useState<string | null>(null);

  // Form states for Add / Edit
  const [formStructureId, setFormStructureId] = useState<string>(
    selectedStructure ? selectedStructure.id : 'dendrites'
  );
  const [formText, setFormText] = useState<string>('');
  const [formScientificName, setFormScientificName] = useState<string>('');

  // Default anchor positions per structure
  const structureAnchorDefaults: Record<string, { anchor: [number, number, number]; offset: [number, number, number] }> = {
    'dendrites': { anchor: [-2.4, 0.9, 0.15], offset: [-0.6, 0.9, 0.2] },
    'soma': { anchor: [0.0, 0.65, 0.35], offset: [0.0, 1.2, 0.3] },
    'nucleus': { anchor: [0.0, -0.05, 0.3], offset: [-0.6, -0.9, 0.3] },
    'axon-hillock': { anchor: [0.85, 0.0, 0.25], offset: [0.2, 1.0, 0.3] },
    'axon': { anchor: [2.7, -0.15, 0.2], offset: [0.0, -1.0, 0.3] },
    'myelin-sheath': { anchor: [2.0, 0.32, 0.2], offset: [0.0, 1.0, 0.3] },
    'nodes-of-ranvier': { anchor: [2.35, 0.0, 0.2], offset: [0.0, -0.85, 0.3] },
    'axon-terminals': { anchor: [5.1, 0.4, 0.2], offset: [0.2, 0.95, 0.3] },
    'synaptic-boutons': { anchor: [5.7, 0.5, 0.2], offset: [0.5, 0.65, 0.3] },
  };

  const handleStartAdd = () => {
    setIsAdding(true);
    setEditingLabelId(null);
    const targetId = selectedStructure ? selectedStructure.id : 'dendrites';
    setFormStructureId(targetId);
    const targetStruct = NEURON_STRUCTURES.find((s) => s.id === targetId);
    setFormText(targetStruct ? targetStruct.name : '');
    setFormScientificName(targetStruct ? targetStruct.scientificName : '');
  };

  const handleStartEdit = (lbl: Neuron3DLabel) => {
    setEditingLabelId(lbl.id);
    setIsAdding(false);
    setFormStructureId(lbl.structureId);
    setFormText(lbl.text);
    setFormScientificName(lbl.scientificName || '');
  };

  const handleSaveLabel = () => {
    if (!formText.trim()) return;

    if (editingLabelId) {
      // Update existing
      const updated = labels.map((l) => {
        if (l.id === editingLabelId) {
          const structDefaults = structureAnchorDefaults[formStructureId] || {
            anchor: l.anchorPosition,
            offset: l.labelOffset,
          };
          return {
            ...l,
            structureId: formStructureId,
            text: formText.trim(),
            scientificName: formScientificName.trim() || undefined,
            anchorPosition: structDefaults.anchor,
            labelOffset: structDefaults.offset,
          };
        }
        return l;
      });
      onLabelsChange(updated);
      setEditingLabelId(null);
    } else {
      // Add new
      const structDefaults = structureAnchorDefaults[formStructureId] || {
        anchor: [0, 1, 0] as [number, number, number],
        offset: [0, 0.8, 0] as [number, number, number],
      };
      const newLabel: Neuron3DLabel = {
        id: `custom-lbl-${Date.now()}`,
        structureId: formStructureId,
        text: formText.trim(),
        scientificName: formScientificName.trim() || undefined,
        anchorPosition: structDefaults.anchor,
        labelOffset: structDefaults.offset,
        visible: true,
        isDefault: false,
        createdAt: Date.now(),
      };
      onLabelsChange([...labels, newLabel]);
      setIsAdding(false);
    }
  };

  const handleCancelForm = () => {
    setIsAdding(false);
    setEditingLabelId(null);
  };

  const handleDeleteLabel = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = labels.filter((l) => l.id !== id);
    onLabelsChange(updated);
    if (activeLabelId === id) {
      onSelectLabel(null);
    }
  };

  const handleToggleVisibility = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = labels.map((l) => (l.id === id ? { ...l, visible: !l.visible } : l));
    onLabelsChange(updated);
  };

  const handleShowAll = () => {
    const updated = labels.map((l) => ({ ...l, visible: true }));
    onLabelsChange(updated);
  };

  const handleHideAll = () => {
    const updated = labels.map((l) => ({ ...l, visible: false }));
    onLabelsChange(updated);
  };

  const visibleCount = labels.filter((l) => l.visible).length;

  return (
    <div className="flex flex-col h-full bg-[#080d1a] border-l border-cyan-950/50">
      {/* Header */}
      <div className="p-3 bg-[#0a1022] border-b border-cyan-950/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-600 to-indigo-500 flex items-center justify-center text-white shadow-sm shadow-cyan-900">
            <Tag className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
              3D Label Manager
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/60 font-mono">
                {visibleCount}/{labels.length}
              </span>
            </h3>
            <p className="text-[10px] text-slate-400">Neuron Anatomical Pinpoints</p>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleStartAdd}
            className="p-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1 shadow-sm transition-colors"
            title="Add New Custom Label"
            data-testid="add-label-btn"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add</span>
          </button>
        </div>
      </div>

      {/* Toolbar: Show All, Hide All, Reset */}
      <div className="px-3 py-2 bg-[#060a14] border-b border-slate-800/80 flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleShowAll}
            className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-cyan-300 flex items-center gap-1 transition-colors"
            title="Show all 3D labels"
            data-testid="show-all-labels-btn"
          >
            <Eye className="w-3 h-3" />
            <span>Show All</span>
          </button>
          <button
            onClick={handleHideAll}
            className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-1 transition-colors"
            title="Hide all 3D labels"
            data-testid="hide-all-labels-btn"
          >
            <EyeOff className="w-3 h-3" />
            <span>Hide All</span>
          </button>
        </div>

        <button
          onClick={onResetDefaults}
          className="px-2 py-1 rounded bg-slate-900/60 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
          title="Reset to default scientific labels"
          data-testid="reset-labels-btn"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Defaults</span>
        </button>
      </div>

      {/* Add / Edit Form Modal / Expandable Card */}
      {(isAdding || editingLabelId) && (
        <div className="p-3 bg-gradient-to-b from-slate-900 via-cyan-950/20 to-slate-900 border-b border-cyan-800/50 space-y-2.5 animate-in fade-in duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
              {editingLabelId ? <Edit2 className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              {editingLabelId ? 'Edit Label' : 'Add New Label'}
            </span>
            <button
              onClick={handleCancelForm}
              className="text-slate-400 hover:text-slate-200 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Structure Selector */}
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Target Structure
            </label>
            <select
              value={formStructureId}
              onChange={(e) => {
                const sid = e.target.value;
                setFormStructureId(sid);
                const matched = NEURON_STRUCTURES.find((s) => s.id === sid);
                if (matched && !editingLabelId) {
                  setFormText(matched.name);
                  setFormScientificName(matched.scientificName);
                }
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              data-testid="label-structure-select"
            >
              {NEURON_STRUCTURES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.scientificName})
                </option>
              ))}
            </select>
          </div>

          {/* Label Name */}
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Label Name
            </label>
            <input
              type="text"
              value={formText}
              onChange={(e) => setFormText(e.target.value)}
              placeholder="e.g., Dendritic Spines"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              data-testid="label-name-input"
            />
          </div>

          {/* Scientific Name */}
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Scientific Name (Optional)
            </label>
            <input
              type="text"
              value={formScientificName}
              onChange={(e) => setFormScientificName(e.target.value)}
              placeholder="e.g., Gemmulae dendriticae"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              data-testid="label-scientific-input"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              onClick={handleCancelForm}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveLabel}
              disabled={!formText.trim()}
              className="px-3 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white font-semibold text-xs flex items-center gap-1 transition-colors shadow-sm"
              data-testid="save-label-btn"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save Label</span>
            </button>
          </div>
        </div>
      )}

      {/* Label Items List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {labels.map((lbl) => {
          const struct = NEURON_STRUCTURES.find((s) => s.id === lbl.structureId);
          const isSelected = activeLabelId === lbl.id;
          const color = struct?.color || '#a78bfa';

          return (
            <div
              key={lbl.id}
              onClick={() => {
                onSelectLabel(isSelected ? null : lbl);
                if (struct) onSelectStructure(struct);
              }}
              className={`group flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer transition-all border ${
                isSelected
                  ? 'bg-cyan-950/70 border-cyan-500/70 text-cyan-200 shadow-sm shadow-cyan-950'
                  : 'bg-slate-900/40 hover:bg-slate-800/60 border-slate-800/50 text-slate-300'
              }`}
              data-testid={`label-item-${lbl.id}`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: color }}
                />
                <div className="truncate">
                  <div className="font-semibold truncate flex items-center gap-1.5">
                    <span>{lbl.text}</span>
                    {lbl.isDefault && (
                      <span className="text-[9px] px-1 py-0.2 rounded bg-slate-800 text-slate-400 font-normal">
                        Default
                      </span>
                    )}
                  </div>
                  {lbl.scientificName && (
                    <div className="text-[10px] text-slate-400 italic truncate font-serif">
                      {lbl.scientificName}
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 shrink-0">
                {/* Target structure focus */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (struct) onSelectStructure(struct);
                    onSelectLabel(lbl);
                  }}
                  className="p-1 rounded text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition-colors"
                  title="Highlight structure"
                >
                  <Target className="w-3.5 h-3.5" />
                </button>

                {/* Edit */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStartEdit(lbl);
                  }}
                  className="p-1 rounded text-slate-400 hover:text-amber-300 hover:bg-slate-800 transition-colors"
                  title="Edit label"
                  data-testid={`edit-label-${lbl.id}`}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>

                {/* Visibility Toggle */}
                <button
                  onClick={(e) => handleToggleVisibility(lbl.id, e)}
                  className={`p-1 rounded hover:bg-slate-800 transition-colors ${
                    lbl.visible ? 'text-cyan-400' : 'text-slate-600'
                  }`}
                  title={lbl.visible ? 'Hide this label' : 'Show this label'}
                  data-testid={`toggle-label-${lbl.id}`}
                >
                  {lbl.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>

                {/* Remove Label */}
                <button
                  onClick={(e) => handleDeleteLabel(lbl.id, e)}
                  className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                  title="Remove label from 3D viewer"
                  data-testid={`delete-label-${lbl.id}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="p-2 border-t border-slate-800/80 bg-[#060a14] text-[10px] text-slate-400 flex items-center justify-between">
        <span>Persistent storage: Local</span>
        <span>{labels.length} total pinpoints</span>
      </div>
    </div>
  );
};
