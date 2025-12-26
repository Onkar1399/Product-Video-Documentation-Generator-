
import React, { useState } from 'react';
import { Guide, Step } from '../types';
import { 
  ArrowLeft, 
  Save, 
  Share2, 
  Trash2, 
  Sparkles,
  Volume2,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { geminiService } from '../services/geminiService';

interface EditorProps {
  guide: Guide;
  onSave: (guide: Guide) => void;
  onBack: () => void;
}

export const Editor: React.FC<EditorProps> = ({ guide, onSave, onBack }) => {
  const [localGuide, setLocalGuide] = useState<Guide>(guide);
  const [activeStepId, setActiveStepId] = useState<string | null>(guide.steps[0]?.id || null);
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);

  const handleUpdateStep = (id: string, updates: Partial<Step>) => {
    setLocalGuide(prev => ({
      ...prev,
      steps: prev.steps.map(s => s.id === id ? { ...s, ...updates } : s)
    }));
  };

  const handleRemoveStep = (id: string) => {
    setLocalGuide(prev => ({
      ...prev,
      steps: prev.steps.filter(s => s.id !== id)
    }));
  };

  const handleGenerateAllVoiceovers = async () => {
    setIsGeneratingVoice(true);
    try {
      const updatedSteps = await Promise.all(localGuide.steps.map(async (step) => {
        if (!step.audioUrl) {
          const audioBase64 = await geminiService.generateVoiceover(`${step.title}. ${step.description}`);
          return { ...step, audioUrl: audioBase64 };
        }
        return step;
      }));
      setLocalGuide(prev => ({ ...prev, steps: updatedSteps, voiceoverEnabled: true }));
    } catch (err) {
      console.error(err);
      alert("Voiceover generation failed. Ensure your API key supports TTS.");
    } finally {
      setIsGeneratingVoice(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Editor Header */}
      <div className="h-16 border-b border-slate-200 flex items-center justify-between px-6 shrink-0 bg-white z-10 sticky top-0">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <input 
            type="text"
            value={localGuide.title}
            onChange={(e) => setLocalGuide(prev => ({ ...prev, title: e.target.value }))}
            className="font-bold text-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 rounded px-2 w-64 md:w-96"
          />
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={handleGenerateAllVoiceovers}
            disabled={isGeneratingVoice}
            className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg border transition-all ${
              localGuide.voiceoverEnabled 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                : 'text-indigo-600 bg-indigo-50 border-indigo-100 hover:bg-indigo-100'
            }`}
          >
            {isGeneratingVoice ? <Loader2 size={16} className="animate-spin" /> : (localGuide.voiceoverEnabled ? <CheckCircle2 size={16} /> : <Volume2 size={16} />)}
            {isGeneratingVoice ? 'Generating Voice...' : (localGuide.voiceoverEnabled ? 'Voiceover Ready' : 'Generate AI Voiceover')}
          </button>
          <button 
            onClick={() => onSave(localGuide)}
            className="flex items-center gap-2 px-4 py-1.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm"
          >
            <Save size={16} />
            Publish Guide
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left: Step List */}
        <div className="w-80 border-r border-slate-200 overflow-y-auto bg-slate-50 p-4 space-y-3">
          <div className="flex items-center justify-between mb-4 px-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Steps ({localGuide.steps.length})</h4>
          </div>
          
          {localGuide.steps.map((step, index) => (
            <div 
              key={step.id}
              onClick={() => setActiveStepId(step.id)}
              className={`p-3 rounded-xl border transition-all cursor-pointer group ${
                activeStepId === step.id 
                  ? 'bg-white border-indigo-200 shadow-sm ring-1 ring-indigo-500/10' 
                  : 'bg-transparent border-transparent hover:bg-white hover:border-slate-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-500">
                  {index + 1}
                </span>
                <div className="flex-1 overflow-hidden">
                  <h5 className={`text-sm font-semibold truncate ${activeStepId === step.id ? 'text-indigo-700' : 'text-slate-700'}`}>
                    {step.title || 'Untitled Step'}
                  </h5>
                  <div className="flex items-center gap-2">
                     <p className="text-xs text-slate-500 truncate">{step.description}</p>
                     {step.audioUrl && <Volume2 size={10} className="text-emerald-500 shrink-0" />}
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); handleRemoveStep(step.id); }} className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-opacity">
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
          
          <button className="w-full py-3 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-sm font-medium hover:border-indigo-300 hover:text-indigo-500 transition-all flex items-center justify-center gap-2">
            <Sparkles size={16} />
            Add AI Step
          </button>
        </div>

        {/* Right: Detailed Edit Area */}
        <div className="flex-1 overflow-y-auto bg-slate-50 p-10 flex flex-col items-center">
          {activeStepId ? (
            <div className="max-w-3xl w-full bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="p-8 border-b border-slate-100 bg-slate-50/30">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Step Title</label>
                <input 
                  type="text"
                  value={localGuide.steps.find(s => s.id === activeStepId)?.title || ''}
                  onChange={(e) => handleUpdateStep(activeStepId, { title: e.target.value })}
                  className="w-full text-2xl font-bold text-slate-900 bg-transparent focus:outline-none"
                />
              </div>
              
              <div className="p-8 space-y-8">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Visual Content</label>
                  <div className="aspect-video bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 group relative shadow-inner">
                    {localGuide.steps.find(s => s.id === activeStepId)?.imageUrl ? (
                      <img 
                        src={localGuide.steps.find(s => s.id === activeStepId)?.imageUrl} 
                        className="w-full h-full object-cover" 
                        alt="Step Screenshot"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">No image</div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Step Narration</label>
                  <textarea 
                    value={localGuide.steps.find(s => s.id === activeStepId)?.description || ''}
                    onChange={(e) => handleUpdateStep(activeStepId, { description: e.target.value })}
                    rows={4}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-700 leading-relaxed transition-all"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-4">
              <Sparkles size={48} className="animate-pulse text-indigo-200" />
              <p className="font-medium text-slate-500">Select a step to refine your guide</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
