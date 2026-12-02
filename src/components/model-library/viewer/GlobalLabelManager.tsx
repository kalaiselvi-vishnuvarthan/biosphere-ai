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
  Target,
  Sparkles,
} from 'lucide-react';
import type { Biological3DLabel } from '../../../data/biologicalLibrary/models/globalModelLabels';
import type { BiologicalModelEntry, BiologicalStructure } from '../../../data/biologicalLibrary/biologicalModelTypes';

interface GlobalLabelManagerProps {
  model: BiologicalModelEntry;
  labels: Biological3DLabel[];
  onLabelsChange: (labels: Biological3DLabel[]) => void;
  onResetDefaults: () => void;
  selectedStructure: BiologicalStructure | null;
  onSelectStructure: (structure: BiologicalStructure | null) => void;
  activeLabelId: string | null;
  onSelectLabel: (label: Biological3DLabel | null) => void;
}

/**
 * Universal 3D Label Manager for all models in the BioSphere AI Library.
 * Provides full control to Add, Edit, Temporarily Hide, and Permanently Remove
 * 3D labels with stable IDs and persistent state.
 */
export const GlobalLabelManager: React.FC<GlobalLabelManagerProps> = ({
  model,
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
  const structures = model.structures || [];
  const defaultStructId = structures[0]?.id || 'structure-1';

  const [formStructureId, setFormStructureId] = useState<string>(
    selectedStructure ? selectedStructure.id : defaultStructId
  );
  const [formText, setFormText] = useState<string>('');
  const [formScientificName, setFormScientificName] = useState<string>('');

  const handleStartAdd = () => {
    setIsAdding(true);
    setEditingLabelId(null);
    const targetId = selectedStructure ? selectedStructure.id : defaultStructId;
    setFormStructureId(targetId);
    const targetStruct = structures.find((s) => s.id === targetId);
    setFormText(targetStruct ? targetStruct.name : '');
    setFormScientificName(targetStruct ? targetStruct.scientificName || '' : '');
  };

  const handleStartEdit = (lbl: Biological3DLabel) => {
    setEditingLabelId(lbl.id);
    setIsAdding(false);
    setFormStructureId(lbl.structureId);
    setFormText(lbl.text);
    setFormScientificName(lbl.scientificName || '');
  };

  const handleSaveLabel = () => {
    if (!formText.trim()) return;

    const targetStruct = structures.find((s) => s.id === formStructureId);
    const defaultOffset = targetStruct?.explodedOffset || [0, 0, 0];

    if (editingLabelId) {
      // Update existing
      const updated = labels.map((l) => {
        if (l.id === editingLabelId) {
          return {
            ...l,
            structureId: formStructureId,
            text: formText.trim(),
            scientificName: formScientificName.trim() || undefined,
          };
        }
        return l;
      });
      onLabelsChange(updated);
      setEditingLabelId(null);
    } else {
      // Add new custom label with unique stable ID
      const newLabel: Biological3DLabel = {
        id: `lbl-custom-${Date.now()}`,
        modelId: model.id,
        structureId: formStructureId,
        text: formText.trim(),
        scientificName: formScientificName.trim() || undefined,
        anchorPosition: [
          defaultOffset[0] * 0.7,
          defaultOffset[1] * 0.7,
          defaultOffset[2] * 0.7,
        ],
        labelOffset: [
          Math.sign(defaultOffset[0] || 1) * 0.5,
          Math.sign(defaultOffset[1] || 1) * 0.5,
          0.3,
        ],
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

  // Permanently remove label by unique stable ID
  const handleDeleteLabel = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = labels.filter((l) => l.id !== id);
    onLabelsChange(updated);
    if (activeLabelId === id) {
      onSelectLabel(null);
    }
  };

  // Toggle temporary visibility of label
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
    <div className="flex flex-col h-full bg-[#080d1a] border-l border-cyan-950/50" data-testid="global-label-manager">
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
            <p className="text-[10px] text-slate-400 font-mono">
              {model.id} · {model.name}
            </p>
          </div>
        </div>

        {/* Global Toolbar: Add, Reset */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleStartAdd}
            className="p-1 px-2 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-semibold flex items-center gap-1 transition-colors shadow-sm"
            title="Add Custom 3D Label"
            data-testid="add-label-btn"
          >
            <Plus className="w-3 h-3" />
            <span>Add</span>
          </button>
          <button
            onClick={onResetDefaults}
            className="p-1 px-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[11px] transition-colors"
            title="Reset to Default Scientific Labels"
            data-testid="reset-default-labels-btn"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Global Show / Hide All Bar */}
      <div className="px-3 py-1.5 bg-slate-900/60 border-b border-slate-800/80 flex items-center justify-between text-[11px]">
        <span className="text-slate-400">Display All Labels:</span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleShowAll}
            className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 font-medium transition-colors"
            data-testid="show-all-labels-btn"
          >
            Show All
          </button>
          <span className="text-slate-600">|</span>
          <button
            onClick={handleHideAll}
            className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 font-medium transition-colors"
            data-testid="hide-all-labels-btn"
          >
            Hide All
          </button>
        </div>
      </div>

      {/* Add / Edit Form Modal inside manager */}
      {(isAdding || editingLabelId) && (
        <div className="p-3 bg-gradient-to-b from-cyan-950/40 to-slate-900 border-b border-cyan-800/60 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {editingLabelId ? 'Edit 3D Label' : 'Add New 3D Annotation'}
            </span>
            <button
              onClick={handleCancelForm}
              className="text-slate-400 hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-400 font-medium block">
              Target Structure:
            </label>
            <select
              value={formStructureId}
              onChange={(e) => {
                setFormStructureId(e.target.value);
                const s = structures.find((st) => st.id === e.target.value);
                if (s && !formText) {
                  setFormText(s.name);
                  setFormScientificName(s.scientificName || '');
                }
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              {structures.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.id})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-400 font-medium block">
              Label Display Name:
            </label>
            <input
              type="text"
              value={formText}
              onChange={(e) => setFormText(e.target.value)}
              placeholder="e.g. Myocardium / Axon Hillock"
              className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              data-testid="label-input-text"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-400 font-medium block">
              Scientific Name (Optional):
            </label>
            <input
              type="text"
              value={formScientificName}
              onChange={(e) => setFormScientificName(e.target.value)}
              placeholder="e.g. Latin terminology"
              className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-serif italic"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              onClick={handleCancelForm}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveLabel}
              disabled={!formText.trim()}
              className="px-3 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1 transition-colors disabled:opacity-40"
              data-testid="save-label-btn"
            >
              <Check className="w-3 h-3" />
              <span>{editingLabelId ? 'Update' : 'Create Label'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Label List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        {labels.length === 0 ? (
          <div className="p-6 text-center text-slate-500 text-xs space-y-2">
            <Tag className="w-8 h-8 mx-auto opacity-30 text-slate-400" />
            <p>No 3D labels found for this model.</p>
            <button
              onClick={onResetDefaults}
              className="px-3 py-1 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 text-[11px] font-semibold hover:bg-cyan-900"
            >
              Load Default Labels
            </button>
          </div>
        ) : (
          labels.map((lbl) => {
            const struct = structures.find((s) => s.id === lbl.structureId);
            const color = struct?.color || '#38bdf8';
            const isSelected = selectedStructure?.id === lbl.structureId;
            const isActive = activeLabelId === lbl.id;

            return (
              <div
                key={lbl.id}
                onClick={() => {
                  if (struct) onSelectStructure(struct);
                  onSelectLabel(lbl);
                }}
                className={`p-2 rounded-lg border text-xs cursor-pointer transition-all flex items-center justify-between gap-2 select-none ${
                  isActive || isSelected
                    ? 'bg-cyan-950/80 border-cyan-500/80 shadow-md ring-1 ring-cyan-500/30'
                    : 'bg-slate-900/70 border-slate-800/80 hover:bg-slate-850 hover:border-slate-700'
                } ${!lbl.visible ? 'opacity-50' : 'opacity-100'}`}
                data-testid={`label-item-${lbl.id}`}
              >
                {/* Left info */}
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="font-semibold text-slate-200 truncate leading-tight">
                      {lbl.text}
                    </span>
                    {lbl.scientificName && (
                      <span className="text-[10px] text-slate-400 italic font-serif truncate leading-tight">
                        {lbl.scientificName}
                      </span>
                    )}
                    <span className="text-[9px] font-mono text-slate-500">
                      ID: {lbl.id}
                    </span>
                  </div>
                </div>

                {/* Right action buttons */}
                <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                  {/* Eye: Toggle Visibility */}
                  <button
                    onClick={(e) => handleToggleVisibility(lbl.id, e)}
                    className={`p-1 rounded text-xs transition-colors ${
                      lbl.visible
                        ? 'text-cyan-400 hover:text-cyan-200 hover:bg-cyan-950/60'
                        : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
                    }`}
                    title={lbl.visible ? 'Hide Label' : 'Show Label'}
                    data-testid={`toggle-visibility-${lbl.id}`}
                  >
                    {lbl.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>

                  {/* Edit */}
                  <button
                    onClick={() => handleStartEdit(lbl)}
                    className="p-1 rounded text-slate-400 hover:text-amber-300 hover:bg-amber-950/40 transition-colors"
                    title="Edit Label"
                    data-testid={`edit-label-${lbl.id}`}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  {/* Remove Label (Completely deletes the annotation) */}
                  <button
                    onClick={(e) => handleDeleteLabel(lbl.id, e)}
                    className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
                    title="Remove Label completely from 3D scene"
                    data-testid={`remove-label-${lbl.id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Info */}
      <div className="p-2.5 bg-slate-900/80 border-t border-slate-800/80 text-[10px] text-slate-400 flex items-center justify-between">
        <span className="flex items-center gap-1">
          <Target className="w-3 h-3 text-cyan-400" />
          Click any label to inspect in 3D
        </span>
        <button
          onClick={onResetDefaults}
          className="text-cyan-400 hover:text-cyan-300 underline font-medium"
        >
          Restore Defaults
        </button>
      </div>
    </div>
  );
};
