
import React from 'react';
import { Guide } from '../types';
import { Clock, MoreVertical, Eye, FileEdit } from 'lucide-react';

interface DashboardProps {
  guides: Guide[];
  onOpenGuide: (id: string, view: 'editor' | 'viewer') => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ guides, onOpenGuide }) => {
  if (guides.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-10 text-center">
        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-6">
          <Zap className="text-indigo-600 w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">No guides yet</h2>
        <p className="text-slate-500 max-w-sm mb-8">
          Create your first interactive guide using our AI-powered screen recorder to simplify documentation.
        </p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {guides.map((guide) => (
          <div 
            key={guide.id}
            className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:border-indigo-200 transition-all duration-300"
          >
            {/* Thumbnail */}
            <div className="h-44 bg-slate-100 relative overflow-hidden">
              {guide.thumbnail ? (
                <img 
                  src={guide.thumbnail} 
                  alt={guide.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-300">
                  <BookOpen size={48} />
                </div>
              )}
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-1.5 bg-white rounded-lg shadow-sm hover:bg-slate-50 text-slate-600 border border-slate-200">
                  <MoreVertical size={16} />
                </button>
              </div>
              <div className="absolute bottom-3 left-3">
                <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                  guide.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  {guide.status}
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="p-5">
              <h3 className="font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">{guide.title}</h3>
              <p className="text-sm text-slate-500 line-clamp-2 mb-4 h-10">{guide.description}</p>
              
              <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                <div className="flex items-center gap-1.5 text-slate-400 text-xs font-medium">
                  <Clock size={14} />
                  {new Date(guide.createdAt).toLocaleDateString()}
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => onOpenGuide(guide.id, 'viewer')}
                    className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  >
                    <Eye size={18} />
                  </button>
                  <button 
                    onClick={() => onOpenGuide(guide.id, 'editor')}
                    className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  >
                    <FileEdit size={18} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Re-importing icon locally for helper visibility
import { Zap, BookOpen } from 'lucide-react';
