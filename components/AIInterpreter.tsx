import React, { useState } from 'react';
import { WellData, AIInterpretationResult, StatisticalAnalysis } from '../types';
import { interpretInterval } from '../services/geminiService';

interface Props {
  data: WellData;
  onAnalysisComplete: (result: AIInterpretationResult) => void;
}

// Collapsible Stats Component
const SupportingStats: React.FC<{ stats: StatisticalAnalysis[] }> = ({ stats }) => {
  if (!stats || stats.length === 0) return null;

  return (
    <details className="mt-2 text-[13px] text-slate-800 group">
      <summary className="cursor-pointer py-2 px-2 rounded-lg bg-gray-50 border border-gray-200 hover:bg-gray-100 transition-colors list-none flex items-center justify-between">
        <span className="font-medium text-slate-600">View supporting stats</span>
        <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
      </summary>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 py-3">
        {stats.map((s, i) => (
          <div key={i} className="bg-white p-2 rounded border border-gray-100 shadow-sm">
             <div className="font-bold text-xs text-slate-500 uppercase">{s.curve}</div>
             <div className="flex justify-between mt-1 text-xs">
                <span>Mean: {s.mean.toFixed(2)}</span>
                <span>Max: {s.max.toFixed(2)}</span>
             </div>
             <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>n={s.count}</span>
                <span>std={s.std.toFixed(2)}</span>
             </div>
          </div>
        ))}
        <div className="md:col-span-3 text-[11px] text-gray-400 italic pt-1 text-center">
           Method: {stats[0]?.method || 'statistical analysis'}
        </div>
      </div>
    </details>
  );
};

export const AIInterpreter: React.FC<Props> = ({ data, onAnalysisComplete }) => {
  const [start, setStart] = useState(data.depthMin);
  const [end, setEnd] = useState(Math.min(data.depthMin + 50, data.depthMax)); 
  const [loading, setLoading] = useState(false);
  const [localResult, setLocalResult] = useState<AIInterpretationResult | null>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setLocalResult(null);
    try {
      const res = await interpretInterval(data, start, end, ['TOTAL_GAS', 'GAMMA', 'RESISTIVITY', 'C3_C1']);
      setLocalResult(res);
      onAnalysisComplete(res); 
    } catch (e) {
      alert("Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!localResult) return;
    
    // Create CSV content: Metadata + Stats + Anomalies
    let csv = `Well Name,${data.fileName}\nInterval,${start}-${end}m\n\n`;
    
    csv += "STATISTICS\nCurve,Mean,Min,Max,StdDev,Count\n";
    localResult.statistics.forEach(s => {
      csv += `${s.curve},${s.mean.toFixed(2)},${s.min},${s.max},${s.std.toFixed(2)},${s.count}\n`;
    });
    
    csv += "\nDETECTED ANOMALIES\nDepth,Type,Description,Severity,Z-Score\n";
    localResult.anomalies.forEach(a => {
      csv += `${a.depth},${a.type},"${a.description}",${a.severity},${a.zScore?.toFixed(2) || ''}\n`;
    });
    
    csv += `\nSUMMARY\n"${localResult.summary.replace(/"/g, '""')}"`;

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Analysis_${data.fileName}_${start}-${end}.csv`;
    a.click();
  };

  return (
    <div className="h-full flex flex-col lg:flex-row overflow-hidden">
      {/* Config Panel */}
      <div className="w-full lg:w-1/3 bg-white border-r border-gray-200 p-6 flex flex-col overflow-y-auto">
        <h2 className="text-xl font-bold text-gray-800 mb-6">AI Interpretation</h2>
        
        <div className="space-y-6">
          <div className="bg-orange-50 p-4 rounded-lg border border-orange-100">
             <h3 className="text-sm font-semibold text-orange-800 mb-2">Select Depth Interval</h3>
             <div className="flex gap-4">
               <div>
                 <label className="text-xs text-gray-500 block mb-1">Start (m)</label>
                 <input 
                   type="number" 
                   value={start}
                   onChange={(e) => setStart(Number(e.target.value))}
                   className="w-full border border-gray-300 rounded p-2"
                 />
               </div>
               <div>
                 <label className="text-xs text-gray-500 block mb-1">End (m)</label>
                 <input 
                   type="number" 
                   value={end}
                   onChange={(e) => setEnd(Number(e.target.value))}
                   className="w-full border border-gray-300 rounded p-2"
                 />
               </div>
             </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <p className="text-xs text-blue-800">
               <strong>Pro Tip:</strong> Running analysis will now automatically overlay Lithology predictions and Anomalies onto the main Log Viewer tracks.
            </p>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={loading}
            className={`w-full py-3 rounded-lg text-white font-medium shadow-md transition-all
              ${loading ? 'bg-gray-400 cursor-wait' : 'bg-orange-500 hover:bg-orange-600 active:scale-95'}
            `}
          >
            {loading ? 'Analyzing...' : 'Run Interpretation'}
          </button>
          
          {localResult && (
             <button
               onClick={handleExportCSV}
               className="w-full py-3 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
             >
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
               Export Report (CSV)
             </button>
          )}
        </div>
      </div>

      {/* Results Panel */}
      <div className="flex-1 bg-gray-50 p-6 overflow-y-auto">
        {localResult ? (
          <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
            {/* Summary Card */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
               <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-gray-800">Executive Summary</h3>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-[#eef7ff] rounded-lg shadow-sm border border-[#e0f0ff]">
                    <span className="w-2 h-2 bg-[#12b981] rounded-full"></span>
                    <span className="text-[11px] font-semibold text-[#164e63]">Automated Analysis · Confidence: Medium</span>
                  </div>
               </div>
               <div className="text-gray-700 leading-relaxed whitespace-pre-wrap font-medium text-sm">
                   {localResult.summary}
               </div>
               <div className="mt-4 pt-3 border-t border-gray-100">
                   <SupportingStats stats={localResult.statistics} />
               </div>
            </div>

            {/* Segments Preview */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
               <h3 className="text-lg font-bold text-gray-800 mb-2">Estimated Lithology</h3>
               <div className="space-y-2">
                 {localResult.lithologySegments.map((seg, idx) => (
                    <div key={idx} className="flex items-center gap-4 text-sm border-b border-gray-100 pb-2">
                        <div className="w-4 h-4 rounded border border-gray-300" style={{backgroundColor: seg.color}}></div>
                        <span className="font-mono text-gray-500">{seg.start}m - {seg.end}m</span>
                        <span className="font-bold text-gray-700">{seg.lithology}</span>
                        <span className="text-xs text-gray-400">({Math.round(seg.confidence * 100)}% conf)</span>
                    </div>
                 ))}
               </div>
               <div className="mt-2 text-xs text-gray-400 italic">Method: simple rule-based thresholds (GAMMA baseline + resistivity slope).</div>
            </div>

            {/* Anomalies */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
               <h3 className="text-lg font-bold text-gray-800 mb-4">Detected Anomalies</h3>
               <div className="space-y-3">
                 {localResult.anomalies.map((ano, idx) => (
                   <div key={idx} className={`p-4 rounded-lg border-l-4 flex justify-between items-start
                     ${ano.severity === 'high' ? 'bg-red-50 border-red-500' : 'bg-yellow-50 border-yellow-500'}
                   `}>
                     <div>
                       <div className="flex items-center gap-2 mb-1">
                         <span className="font-bold text-gray-800">{ano.type}</span>
                         <span className="text-xs bg-white px-2 py-0.5 rounded border border-gray-200">@{ano.depth}m</span>
                       </div>
                       <p className="text-sm text-gray-600">{ano.description}</p>
                     </div>
                     <div className="flex flex-col items-end gap-1">
                       <span className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded
                         ${ano.severity === 'high' ? 'text-red-700 bg-red-100' : 'text-yellow-700 bg-yellow-100'}
                       `}>
                         {ano.severity}
                       </span>
                       {ano.zScore && <span className="text-[10px] text-gray-400 font-mono">z={ano.zScore.toFixed(1)}</span>}
                     </div>
                   </div>
                 ))}
               </div>
            </div>

            {/* Recommendations */}
            <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
              <h3 className="text-lg font-bold text-blue-900 mb-3">Priority Actions</h3>
              <ul className="list-disc list-inside space-y-2 text-blue-800 text-sm">
                {localResult.recommendations.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
              <div className="mt-4 pt-2 border-t border-blue-200 text-[11px] text-blue-700 italic">
                Note: All claims in this report include a provenance line showing the curves and sample count used. This report is automated — please verify critical decisions with wellsite data and lab results.
              </div>
            </div>

          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-400">
            <div className="text-center">
              <svg className="w-16 h-16 mx-auto mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
              <p>Select an interval and run analysis to see AI insights.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};