
import React, { useState, useRef, useEffect } from 'react';
import { X, Play, Square, Sparkles, Upload, Monitor, Video, Camera } from 'lucide-react';

interface RecorderModalProps {
  onClose: () => void;
  onComplete: (images: string[], context: string) => void;
  isProcessing: boolean;
}

export const RecorderModal: React.FC<RecorderModalProps> = ({ onClose, onComplete, isProcessing }) => {
  const [stage, setStage] = useState<'setup' | 'recording' | 'review'>('setup');
  const [capturedFrames, setCapturedFrames] = useState<string[]>([]);
  const [timer, setTimer] = useState(0);
  const [context, setContext] = useState('');
  const intervalRef = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Sample static images for simulation if camera is unavailable or to demonstrate workflow
  const MOCK_IMAGES = [
    'https://picsum.photos/seed/step1/1280/720',
    'https://picsum.photos/seed/step2/1280/720',
    'https://picsum.photos/seed/step3/1280/720'
  ];

  useEffect(() => {
    if (stage === 'recording') {
      intervalRef.current = window.setInterval(() => {
        setTimer(t => t + 1);
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [stage]);

  const startRecording = async () => {
    // In a real app, we'd use navigator.mediaDevices.getDisplayMedia
    // For this clone, we simulate screen capture using camera for visual feedback
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setStage('recording');
    } catch (err) {
      console.error("Camera access denied, using simulation.", err);
      setStage('recording');
    }
  };

  const stopRecording = () => {
    // Collect frames (simulated)
    setCapturedFrames(MOCK_IMAGES); 
    setStage('review');
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
  };

  const handleFinish = () => {
    onComplete(capturedFrames, context);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 sm:p-10">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
              <Video size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Create New Guide</h3>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">
                {stage === 'setup' ? 'Configure Source' : stage === 'recording' ? 'Capturing Session' : 'Review & Process'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8">
          {stage === 'setup' && (
            <div className="space-y-8 max-w-lg mx-auto py-10">
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={startRecording}
                  className="p-6 rounded-2xl border-2 border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/50 transition-all text-center group"
                >
                  <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Monitor className="text-indigo-600" size={24} />
                  </div>
                  <h4 className="font-bold text-slate-900 mb-1">Screen Record</h4>
                  <p className="text-xs text-slate-500">Capture browser or desktop</p>
                </button>
                <button className="p-6 rounded-2xl border-2 border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/50 transition-all text-center group opacity-50 cursor-not-allowed">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Upload className="text-slate-500" size={24} />
                  </div>
                  <h4 className="font-bold text-slate-900 mb-1">Upload Video</h4>
                  <p className="text-xs text-slate-500">MP4, MOV, or WebM</p>
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Guide Context (Optional)</label>
                <textarea 
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="Tell Gemini what this guide is about (e.g. How to set up a billing profile)"
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-sm"
                  rows={3}
                />
              </div>
            </div>
          )}

          {stage === 'recording' && (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
              <div className="w-full max-w-2xl aspect-video bg-slate-900 rounded-2xl overflow-hidden relative shadow-2xl border-4 border-indigo-500">
                <video ref={videoRef} className="w-full h-full object-cover grayscale brightness-50" />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
                  <div className="flex items-center gap-3 bg-red-500 text-white px-4 py-2 rounded-full font-bold animate-pulse text-sm">
                    <span className="w-2 h-2 bg-white rounded-full" />
                    RECORDING SCREEN
                  </div>
                  <div className="text-6xl font-black text-white tracking-tighter tabular-nums">
                    {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}
                  </div>
                </div>
              </div>
              
              <div className="mt-8 flex gap-4">
                <button 
                  onClick={stopRecording}
                  className="flex items-center gap-2 bg-white border-2 border-slate-200 text-slate-900 px-8 py-3 rounded-2xl font-bold hover:bg-slate-50 hover:border-red-500 hover:text-red-600 transition-all active:scale-95 shadow-sm"
                >
                  <Square size={20} fill="currentColor" />
                  Stop Recording
                </button>
              </div>
            </div>
          )}

          {stage === 'review' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-900">Recorded Scenes ({capturedFrames.length})</h4>
                <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                  <Sparkles size={14} />
                  AI analysis ready
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {capturedFrames.map((frame, i) => (
                  <div key={i} className="aspect-video rounded-xl border border-slate-200 overflow-hidden relative group">
                    <img src={frame} alt={`Frame ${i}`} className="w-full h-full object-cover" />
                    <div className="absolute top-2 left-2 w-6 h-6 bg-slate-900/80 text-white text-[10px] font-bold rounded flex items-center justify-center">
                      #{i + 1}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100 flex items-start gap-4">
                <div className="p-3 bg-white rounded-xl shadow-sm text-indigo-600">
                  <Sparkles size={24} />
                </div>
                <div>
                  <h5 className="font-bold text-slate-900 mb-1">AI Document Generation</h5>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Gemini will analyze your screen capture frames to automatically generate step-by-step descriptions, professional titles, and an executive summary.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-6 border-t border-slate-100 bg-white flex justify-end shrink-0">
          <div className="flex gap-3">
            <button 
              onClick={onClose}
              disabled={isProcessing}
              className="px-6 py-2.5 text-slate-600 font-semibold hover:bg-slate-50 rounded-xl transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            {stage === 'review' && (
              <button 
                onClick={handleFinish}
                disabled={isProcessing}
                className="flex items-center gap-2 bg-indigo-600 text-white px-8 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 active:scale-95 disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Gemini is thinking...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Generate Guide
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
