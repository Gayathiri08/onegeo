import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { LandingUpload } from './components/LandingUpload';
import { LogViewer } from './components/LogViewer';
import { AIInterpreter } from './components/AIInterpreter';
import { ChatBot } from './components/ChatBot';
import { WellData, ViewMode, AIInterpretationResult, NavigationEvent } from './types';

export default function App() {
  const [data, setData] = useState<WellData | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('upload');
  const [apiKeyMissing, setApiKeyMissing] = useState(false);
  
  // Shared State for Visualization Integration
  const [aiResult, setAiResult] = useState<AIInterpretationResult | null>(null);
  const [navEvent, setNavEvent] = useState<NavigationEvent | null>(null);

  React.useEffect(() => {
    // Robust check for API Key that handles Vite (import.meta.env) and legacy (process.env)
    let hasKey = false;
    try {
      // Check Vite env first
      // @ts-ignore
      const viteKey = import.meta.env?.VITE_GEMINI_API_KEY;
      if (viteKey && viteKey !== 'your_real_api_key_here') {
        hasKey = true;
      } else {
        // Fallback to process.env (safely)
        hasKey = typeof process !== 'undefined' && !!process.env.API_KEY; 
      }
    } catch (e) {
      hasKey = false;
    }
    setApiKeyMissing(!hasKey);
  }, []);

  const handleDataLoaded = (loadedData: WellData) => {
    setData(loadedData);
    setViewMode('visualize');
  };

  const handleNavigate = (depth: number) => {
    setNavEvent({ depth, highlight: true });
    // If not in visualize mode, switch to it
    if (viewMode !== 'visualize') {
        setViewMode('visualize');
    }
  };

  const renderContent = () => {
    if (!data && viewMode !== 'upload') {
      setViewMode('upload');
      return null;
    }

    switch (viewMode) {
      case 'upload':
        return <LandingUpload onDataLoaded={handleDataLoaded} />;
      case 'visualize':
        return data ? <LogViewer data={data} aiResult={aiResult} navEvent={navEvent} /> : null;
      case 'interpret':
        return data ? <AIInterpreter data={data} onAnalysisComplete={setAiResult} /> : null;
      case 'chat':
        return data ? <ChatBot data={data} onNavigate={handleNavigate} /> : null;
      default:
        return <LandingUpload onDataLoaded={handleDataLoaded} />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-gray-50">
      <Sidebar 
        currentMode={viewMode} 
        setMode={setViewMode} 
        hasData={!!data} 
      />
      
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 h-16 flex items-center px-8 justify-between shadow-sm shrink-0">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-orange-500 rounded flex items-center justify-center text-white font-bold">
                1G
             </div>
             <h1 className="text-xl font-bold text-gray-800">One-Geo <span className="text-gray-400 font-normal">| Mudlogging Analyst</span></h1>
          </div>
          <div className="flex items-center gap-4">
             {data && (
                <div className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                  File: {data.fileName}
                </div>
             )}
             
             <div className={`text-xs px-3 py-1 rounded-full border flex items-center gap-2 ${
               !apiKeyMissing 
                 ? "bg-green-50 text-green-700 border-green-200" 
                 : "bg-gray-100 text-gray-600 border-gray-200"
             }`}>
               <span className={`w-2 h-2 rounded-full ${!apiKeyMissing ? "bg-green-500" : "bg-gray-400"}`}></span>
               {!apiKeyMissing ? "AI Online" : "Local Mode"}
             </div>
          </div>
        </header>

        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden relative">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}