
import React, { useState, useEffect } from 'react';
import { AppState, Guide, ViewState } from './types';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Editor } from './components/Editor';
import { Viewer } from './components/Viewer';
import { RecorderModal } from './components/RecorderModal';
import { geminiService } from './services/geminiService';

const MOCK_DATA: Guide[] = [
  {
    id: '1',
    title: 'How to export your data as CSV',
    description: 'Learn the quickest way to pull your analytics into a spreadsheet-compatible format.',
    status: 'published',
    createdAt: Date.now() - 86400000,
    thumbnail: 'https://picsum.photos/seed/doc1/1280/720',
    steps: [
      { id: 's1', title: 'Open Analytics Tab', description: 'Navigate to the analytics section from the sidebar.', order: 0, imageUrl: 'https://picsum.photos/seed/s1/1280/720' },
      { id: 's2', title: 'Click Export Button', description: 'Find the export button in the top right corner.', order: 1, imageUrl: 'https://picsum.photos/seed/s2/1280/720' },
    ]
  },
  {
    id: '2',
    title: 'Team collaboration settings',
    description: 'A guide on how to add team members and manage their permissions effectively.',
    status: 'draft',
    createdAt: Date.now() - 172800000,
    thumbnail: 'https://picsum.photos/seed/doc2/1280/720',
    steps: []
  }
];

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    guides: MOCK_DATA,
    activeGuideId: null,
    currentView: 'dashboard',
    isProcessing: false
  });

  const [showRecorder, setShowRecorder] = useState(false);

  const handleNewProject = () => {
    setShowRecorder(true);
  };

  const handleGenerateGuide = async (images: string[], context: string) => {
    setState(prev => ({ ...prev, isProcessing: true }));
    try {
      // Use images and context to let Gemini generate the guide
      const result = await geminiService.generateGuideFromImages(images, context);
      
      const newGuide: Guide = {
        id: Math.random().toString(36).substr(2, 9),
        title: result.title,
        description: result.description,
        status: 'draft',
        createdAt: Date.now(),
        steps: result.steps,
        thumbnail: images[0]
      };

      setState(prev => ({
        ...prev,
        guides: [newGuide, ...prev.guides],
        activeGuideId: newGuide.id,
        currentView: 'editor',
        isProcessing: false
      }));
      setShowRecorder(false);
    } catch (err) {
      console.error("Failed to generate guide", err);
      setState(prev => ({ ...prev, isProcessing: false }));
      alert("Something went wrong while processing the images. Check your Gemini API Key.");
    }
  };

  const handleOpenGuide = (id: string, view: ViewState) => {
    setState(prev => ({
      ...prev,
      activeGuideId: id,
      currentView: view
    }));
  };

  const handleSaveGuide = (updatedGuide: Guide) => {
    setState(prev => ({
      ...prev,
      guides: prev.guides.map(g => g.id === updatedGuide.id ? updatedGuide : g),
      currentView: 'dashboard'
    }));
  };

  const activeGuide = state.guides.find(g => g.id === state.activeGuideId);

  return (
    <div className="antialiased text-slate-900">
      {state.currentView === 'dashboard' && (
        <Layout 
          activeView="dashboard" 
          onNavigate={(v) => setState(p => ({ ...p, currentView: v }))}
          onNewProject={handleNewProject}
        >
          <Dashboard 
            guides={state.guides} 
            onOpenGuide={handleOpenGuide}
          />
        </Layout>
      )}

      {state.currentView === 'editor' && activeGuide && (
        <Editor 
          guide={activeGuide}
          onSave={handleSaveGuide}
          onBack={() => setState(prev => ({ ...prev, currentView: 'dashboard' }))}
        />
      )}

      {state.currentView === 'viewer' && activeGuide && (
        <Viewer 
          guide={activeGuide}
          onBack={() => setState(prev => ({ ...prev, currentView: 'dashboard' }))}
        />
      )}

      {showRecorder && (
        <RecorderModal 
          onClose={() => setShowRecorder(false)}
          onComplete={handleGenerateGuide}
          isProcessing={state.isProcessing}
        />
      )}
    </div>
  );
};

export default App;
