
import React, { useState, useRef } from 'react';
import { Guide, Step } from '../types';
import { ArrowLeft, CheckCircle, ExternalLink, Play, Pause, Volume2 } from 'lucide-react';

// Helper functions for PCM decoding as per Google GenAI guidelines
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

interface ViewerProps {
  guide: Guide;
  onBack: () => void;
}

export const Viewer: React.FC<ViewerProps> = ({ guide, onBack }) => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  const stopAudio = () => {
    if (sourceRef.current) {
      try {
        sourceRef.current.stop();
      } catch (e) {}
      sourceRef.current = null;
    }
    setPlayingId(null);
  };

  const playStepAudio = async (step: Step) => {
    if (!step.audioUrl) return;

    if (playingId === step.id) {
      stopAudio();
      return;
    }

    stopAudio();

    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }

    try {
      setPlayingId(step.id);
      const audioData = decodeBase64(step.audioUrl);
      const buffer = await decodeAudioData(audioData, audioContextRef.current, 24000, 1);
      
      const source = audioContextRef.current.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContextRef.current.destination);
      source.onended = () => {
        if (playingId === step.id) setPlayingId(null);
      };
      source.start();
      sourceRef.current = source;
    } catch (err) {
      console.error("Audio playback error:", err);
      setPlayingId(null);
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#F8FAFC] overflow-y-auto">
      <nav className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200 h-16 px-6 flex items-center justify-between">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-medium text-sm transition-colors"
        >
          <ArrowLeft size={18} />
          Dashboard
        </button>
        <div className="flex items-center gap-3">
          {guide.voiceoverEnabled && (
            <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase tracking-wider rounded-full border border-emerald-100">
              <Volume2 size={12} />
              AI Voiceover
            </span>
          )}
          <button className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-md hover:bg-indigo-700 transition-all active:scale-95">
            Share Guide
            <ExternalLink size={14} />
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto w-full px-6 py-12 md:py-24">
        <header className="mb-20 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
             <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                <Play size={16} fill="white" />
             </div>
             <span className="text-indigo-600 font-bold uppercase tracking-widest text-xs">Clueso Interactive Guide</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tight mb-8 leading-tight">{guide.title}</h1>
          <p className="text-xl text-slate-500 leading-relaxed max-w-2xl">{guide.description}</p>
        </header>

        <div className="space-y-32">
          {guide.steps.map((step, idx) => (
            <section key={step.id} className="relative group">
              {idx < guide.steps.length - 1 && (
                <div className="absolute left-[23px] top-[60px] bottom-[-100px] w-0.5 bg-slate-100 group-hover:bg-indigo-100 transition-colors" />
              )}

              <div className="flex flex-col md:flex-row items-start gap-10">
                <div className="shrink-0 w-12 h-12 rounded-2xl bg-white border-2 border-slate-100 text-slate-400 flex items-center justify-center font-bold text-xl shadow-sm relative z-10 group-hover:border-indigo-500 group-hover:text-indigo-600 transition-all">
                  {idx + 1}
                </div>
                
                <div className="flex-1 space-y-8">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <h3 className="text-3xl font-bold text-slate-900 tracking-tight">{step.title}</h3>
                      <p className="text-slate-600 leading-relaxed text-lg max-w-xl">{step.description}</p>
                    </div>
                    {step.audioUrl && (
                      <button 
                        onClick={() => playStepAudio(step)}
                        className={`p-4 rounded-2xl border-2 transition-all shrink-0 ${
                          playingId === step.id 
                            ? 'bg-indigo-600 border-indigo-600 text-white scale-110 shadow-lg shadow-indigo-200' 
                            : 'bg-white border-slate-100 text-indigo-600 hover:border-indigo-200 shadow-sm'
                        }`}
                      >
                        {playingId === step.id ? <Pause size={20} /> : <Volume2 size={20} />}
                      </button>
                    )}
                  </div>
                  
                  {step.imageUrl && (
                    <div className="rounded-[2.5rem] border-8 border-white overflow-hidden shadow-2xl shadow-indigo-100/50 bg-white transform transition-transform group-hover:scale-[1.01]">
                      <img 
                        src={step.imageUrl} 
                        alt={step.title} 
                        className="w-full aspect-video object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>
            </section>
          ))}
        </div>

        <footer className="mt-40 pt-24 border-t border-slate-100 text-center space-y-10">
          <div className="relative inline-block">
             <div className="absolute inset-0 bg-emerald-400 blur-2xl opacity-20 animate-pulse" />
             <div className="relative inline-flex items-center justify-center w-24 h-24 bg-emerald-500 text-white rounded-full shadow-xl">
               <CheckCircle size={48} />
             </div>
          </div>
          <div className="space-y-4">
            <h2 className="text-4xl font-black text-slate-900 tracking-tight">Tutorial Completed!</h2>
            <p className="text-slate-500 max-w-md mx-auto text-lg">
              You've mastered this workflow. This guide was automatically generated using Clueso AI.
            </p>
          </div>
          <div className="flex items-center justify-center gap-4">
            <button 
              onClick={onBack}
              className="px-10 py-4 bg-white border-2 border-slate-100 text-slate-700 font-bold rounded-2xl hover:bg-slate-50 hover:border-slate-200 transition-all shadow-sm"
            >
              Back to Home
            </button>
            <button className="px-10 py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95">
              Copy Public Link
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
