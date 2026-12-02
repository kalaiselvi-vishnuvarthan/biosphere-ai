import React from 'react';
import type { Part } from '../../types/anatomy';
import { ORGAN_DETAILS_DATABASE } from '../../data/anatomyDetails';
import { SYSTEM_MAP } from '../../data/anatomySystems';
import { getConnectionsForStructure } from '../../data/anatomyRelationships';
import { Sparkles, BookOpen, MapPin, Activity, Award, X, ExternalLink, GitBranch, Microscope } from 'lucide-react';

interface OrganDetailCardProps {
  part: Part | null;
  onClose: () => void;
  onAskAiTutor: (query: string) => void;
  onOpenLesson?: (topicId: string) => void;
  onOpenMicroscopicView?: (specimenId?: string) => void;
}

export const OrganDetailCard: React.FC<OrganDetailCardProps> = ({
  part,
  onClose,
  onAskAiTutor,
  onOpenLesson,
  onOpenMicroscopicView
}) => {
  if (!part) return null;

  const systemInfo = SYSTEM_MAP.get(part.system);
  
  const organKey = Object.keys(ORGAN_DETAILS_DATABASE).find(
    key => part.id.toLowerCase().includes(key) || part.name.toLowerCase().includes(key) || (part.conceptId && part.conceptId.toLowerCase().includes(key))
  );
  
  const detail = organKey ? ORGAN_DETAILS_DATABASE[organKey] : null;

  const isFemalePart = part.id.startsWith('VH_F_') || part.id.startsWith('Allen_') || part.id === 'female_skin';

  const scientificName = detail?.scientificName || part.name;
  const commonName = detail?.commonName || part.name;
  const location = detail?.location || `Anatomical region of the ${systemInfo?.name || part.system}`;
  const functionText = detail?.primaryFunction || systemInfo?.description || 'Essential anatomical structure supporting physiological homeostasis.';
  const detailedDesc = detail?.detailedDescription || (isFemalePart
    ? `Authentic adult female anatomical structure cataloged under Human Reference Atlas (HuBMAP v1.5 / NIH 3D Visible Human Female 3DPX-020992). Concept ID: ${part.conceptId || 'N/A'}. Classified under ${systemInfo?.name || part.system}.`
    : `Official anatomical structure cataloged under BodyParts3D 4.0 reference atlas. Concept ID: ${part.conceptId || 'N/A'}. Classified under ${systemInfo?.name || part.system}.`);

  const connections = getConnectionsForStructure(part.id).length > 0
    ? getConnectionsForStructure(part.id)
    : (organKey ? getConnectionsForStructure(organKey) : []);

  // Match microscopic specimen for quick histology view
  const getMicroscopicSpecimenId = (): string | undefined => {
    const text = (part.id + ' ' + part.name + ' ' + part.system).toLowerCase();
    if (text.includes('ovar') || text.includes('follic')) return 'ovary-follicle';
    if (text.includes('uter') || text.includes('endometr') || text.includes('cervix') || text.includes('myometr')) return 'uterus-endometrium';
    if (text.includes('mammary') || text.includes('breast') || text.includes('nipple') || text.includes('areola') || text.includes('lactiferous') || text.includes('fat_')) return 'mammary-alveolus';
    if (text.includes('kidney') || text.includes('renal') || text.includes('nephr')) return 'kidney-nephron';
    if (text.includes('heart') || text.includes('ventric') || text.includes('atrium') || text.includes('myocard')) return 'heart-myocardium';
    if (text.includes('lung') || text.includes('bronch') || text.includes('alveol') || text.includes('trachea')) return 'lung-alveolus';
    return undefined;
  };

  const microscopicSpecimenId = getMicroscopicSpecimenId();

  return (
    <div className="liquid-glass-elevated rounded-2xl border border-white/[0.12] p-4 sm:p-5 text-slate-100 shadow-2xl max-w-md w-full relative select-none">
      <button
        onClick={onClose}
        className="absolute top-3 right-3 p-1 text-[#71839A] hover:text-white bg-[#0A1220] hover:bg-[#152337] rounded-lg transition cursor-pointer border border-white/[0.06]"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex items-center gap-2 mb-2">
        <span
          className="w-2.5 h-2.5 rounded-full shadow-sm"
          style={{ backgroundColor: systemInfo?.color || '#20D5C2' }}
        />
        <span className="text-[10.5px] font-mono font-semibold text-[#A5B4C7] tracking-wider uppercase">
          {systemInfo?.name || part.system}
        </span>
      </div>

      <h3 className="text-base font-bold text-white mb-0.5 tracking-tight">
        {commonName}
      </h3>
      <p className="text-xs font-mono text-[#71839A] mb-3 italic">
        {scientificName} • ID: {part.id} {part.conceptId ? `(${part.conceptId})` : ''}
      </p>

      <div className="space-y-2.5 text-xs text-slate-300 max-h-[320px] overflow-y-auto pr-1">
        <div className="bg-[#070B14] border border-white/[0.06] p-2.5 rounded-xl flex items-start gap-2">
          <MapPin className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-medium text-slate-200">Anatomical Location</div>
            <div className="text-[#A5B4C7] leading-relaxed">{location}</div>
          </div>
        </div>

        <div className="bg-[#070B14] border border-white/[0.06] p-2.5 rounded-xl flex items-start gap-2">
          <Activity className="w-4 h-4 text-[#20D5C2] shrink-0 mt-0.5" />
          <div>
            <div className="font-medium text-slate-200">Physiological Function</div>
            <div className="text-slate-300 leading-relaxed">{functionText}</div>
          </div>
        </div>

        <div className="text-[#A5B4C7] leading-relaxed">
          {detailedDesc}
        </div>

        {connections.length > 0 && (
          <div className="bg-[#070B14] border border-white/[0.08] p-2.5 rounded-xl space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-white text-xs">
              <GitBranch className="w-3.5 h-3.5 text-[#20D5C2] shrink-0" />
              <span>Anatomical Connections & Lumen Continuity</span>
            </div>
            <div className="space-y-1 text-[11px]">
              {connections.map((c, i) => (
                <div key={i} className="text-[#A5B4C7] leading-snug">
                  <span className="text-[#20D5C2] font-medium">→ {c.targetName}:</span> {c.description}
                </div>
              ))}
            </div>
          </div>
        )}

        {detail?.neetKeyPoints && detail.neetKeyPoints.length > 0 && (
          <div className="bg-[#070B14] border border-amber-500/20 p-3 rounded-xl">
            <div className="flex items-center gap-1.5 text-amber-300 font-semibold text-xs mb-1.5">
              <Award className="w-4 h-4 text-amber-400" /> NEET High-Yield Key Points
            </div>
            <ul className="space-y-1 text-[11px] text-[#A5B4C7] list-disc list-inside">
              {detail.neetKeyPoints.map((point, idx) => (
                <li key={idx} className="leading-snug">
                  {point}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Microscopic anatomy button */}
        {onOpenMicroscopicView && (
          <button
            onClick={() => onOpenMicroscopicView(microscopicSpecimenId)}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition cursor-pointer"
          >
            <Microscope className="w-3.5 h-3.5 text-indigo-400" />
            Inspect Microscopic / Histological View
          </button>
        )}

        <div className="text-[10px] text-[#71839A] font-mono border-t border-white/[0.06] pt-2">
          Source: {detail?.attribution || (isFemalePart ? 'Human Reference Atlas (HuBMAP v1.5 / NIH 3DPX-020992) (CC BY 4.0)' : 'BodyParts3D 4.0 © Database Center for Life Science (CC BY 4.0)')}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center gap-2">
        <button
          onClick={() =>
            onAskAiTutor(`Explain the structure, functions, and NEET high-yield facts of the ${commonName} (${scientificName}) in detail.`)
          }
          className="flex-1 py-2 px-3 bg-[#20D5C2] hover:bg-[#1bbba9] text-[#070B14] font-semibold text-xs rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" /> Ask AI Tutor
        </button>

        {onOpenLesson && detail?.relatedTopics?.[0] && (
          <button
            onClick={() => onOpenLesson(detail.relatedTopics[0])}
            className="py-2 px-3 bg-[#0A1220] hover:bg-[#152337] text-white border border-white/[0.08] text-xs font-medium rounded-lg flex items-center gap-1.5 transition cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#20D5C2]" /> Lesson <ExternalLink className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
};
