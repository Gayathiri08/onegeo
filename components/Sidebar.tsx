import React from 'react';
import { ViewMode } from '../types';

interface SidebarProps {
  currentMode: ViewMode;
  setMode: (mode: ViewMode) => void;
  hasData: boolean;
}

const NavItem = ({ 
  label, 
  active, 
  onClick, 
  disabled, 
  icon 
}: { 
  label: string; 
  active: boolean; 
  onClick: () => void; 
  disabled: boolean;
  icon: React.ReactNode;
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200
      ${active 
        ? 'bg-orange-50 text-orange-600 font-medium' 
        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}
      ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
    `}
  >
    {icon}
    <span>{label}</span>
  </button>
);

export const Sidebar: React.FC<SidebarProps> = ({ currentMode, setMode, hasData }) => {
  return (
    <aside className="w-64 bg-white border-r border-gray-200 h-full flex flex-col shrink-0 z-20">
      <div className="p-6">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Menu</h2>
        <div className="space-y-2">
          <NavItem 
            label="Upload File" 
            active={currentMode === 'upload'} 
            onClick={() => setMode('upload')} 
            disabled={false}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>}
          />
          <NavItem 
            label="Log Viewer" 
            active={currentMode === 'visualize'} 
            onClick={() => setMode('visualize')} 
            disabled={!hasData}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
          />
          <NavItem 
            label="AI Interpretation" 
            active={currentMode === 'interpret'} 
            onClick={() => setMode('interpret')} 
            disabled={!hasData}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
          />
          <NavItem 
            label="Analyst Chat" 
            active={currentMode === 'chat'} 
            onClick={() => setMode('chat')} 
            disabled={!hasData}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>}
          />
        </div>
      </div>
      
      <div className="mt-auto p-6 border-t border-gray-200">
        <div className="flex items-center justify-between gap-3 px-3 py-2.5 bg-[#eef7ff] rounded-lg shadow-sm max-w-[230px]">
           <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[#12b981] rounded-full shadow-[0_0_0_4px_rgba(18,185,129,0.06)]"></span>
              <span className="font-semibold text-[13px] text-[#0f172a]">Assistant</span>
           </div>
           <div className="text-[12px] text-[#164e63]">AI-assisted (local)</div>
        </div>
      </div>
    </aside>
  );
};