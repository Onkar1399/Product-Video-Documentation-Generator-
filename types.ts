
export interface Step {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  audioUrl?: string; // New: for AI generated voiceover
  order: number;
}

export interface Guide {
  id: string;
  title: string;
  description: string;
  status: 'draft' | 'published' | 'generating';
  createdAt: number;
  steps: Step[];
  thumbnail?: string;
  voiceoverEnabled?: boolean;
}

export type ViewState = 'dashboard' | 'editor' | 'viewer';

export interface AppState {
  guides: Guide[];
  activeGuideId: string | null;
  currentView: ViewState;
  isProcessing: boolean;
}
