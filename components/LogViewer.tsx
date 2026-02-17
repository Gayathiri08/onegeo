import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea, ReferenceLine 
} from 'recharts';
import { WellData, AIInterpretationResult, NavigationEvent, LithologySegment, Anomaly, StatisticalAnalysis } from '../types';
import { LITHOLOGY_COLORS } from '../constants';

interface LogViewerProps {
  data: WellData;
  aiResult: AIInterpretationResult | null;
  navEvent: NavigationEvent | null;
}

// Simple Modal for Supporting Stats
const SupportingStatsModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  anomaly: Anomaly | null;
  stats: StatisticalAnalysis | undefined;
}> = ({ isOpen, onClose, anomaly, stats }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md animate-scale-in" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4 border-b border-gray-100 pb-2">
           <h3 className="font-bold text-gray-800 text-lg">Supporting Statistics</h3>
           <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
           </button>
        </div>
        
        {anomaly && (
          <div className="bg-orange-50 p-4 rounded-lg border border-orange-100 mb-4">
             <div className="flex items-center gap-2 mb-2">
                <span className={`w-2 h-2 rounded-full ${anomaly.severity === 'high' ? 'bg-red-500' : 'bg-yellow-500'}`}></span>
                <span className="font-bold text-gray-800">{anomaly.type}</span>
             </div>
             <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="text-gray-500">Depth:</div>
                <div className="font-mono font-medium">{anomaly.depth} m</div>
                <div className="text-gray-500">Value:</div>
                <div className="font-mono font-medium">{anomaly.value?.toFixed(2) || 'N/A'}</div>
                <div className="text-gray-500">Z-Score:</div>
                <div className="font-mono font-bold text-orange-700">{anomaly.zScore?.toFixed(2) ?? 'N/A'}</div>
             </div>
             <div className="mt-2 text-xs text-gray-500 italic">
               "{anomaly.description}"
             </div>
          </div>
        )}

        {stats ? (
          <div>
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Dataset Stats ({stats.curve})</h4>
            <div className="grid grid-cols-3 gap-2 text-sm text-center">
               <div className="bg-gray-50 p-2 rounded">
                 <div className="text-gray-400 text-xs">Mean</div>
                 <div className="font-bold text-gray-700">{stats.mean.toFixed(2)}</div>
               </div>
               <div className="bg-gray-50 p-2 rounded">
                 <div className="text-gray-400 text-xs">Std Dev</div>
                 <div className="font-bold text-gray-700">{stats.std.toFixed(2)}</div>
               </div>
               <div className="bg-gray-50 p-2 rounded">
                 <div className="text-gray-400 text-xs">Count</div>
                 <div className="font-bold text-gray-700">{stats.count}</div>
               </div>
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-400 text-sm py-4">No statistical context available for this anomaly.</div>
        )}
        
        <div className="mt-6 flex justify-end">
           <button onClick={onClose} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium text-sm transition-colors">
             Close
           </button>
        </div>
      </div>
    </div>
  );
};

export const LogViewer: React.FC<LogViewerProps> = ({ data, aiResult, navEvent }) => {
  const [zoom, setZoom] = useState<number>(1);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAnomaly, setSelectedAnomaly] = useState<Anomaly | null>(null);
  const [selectedStats, setSelectedStats] = useState<StatisticalAnalysis | undefined>(undefined);

  const chartHeight = data.data.length * 20 * zoom; 

  const handleAnomalyClick = (ano: Anomaly) => {
    // Find matching stats
    // The anomaly type usually is "TOTAL_GAS Anomaly" -> curve is "TOTAL_GAS"
    const curveName = ano.type.split(' ')[0]; 
    const stats = aiResult?.statistics.find(s => s.curve === curveName);
    
    setSelectedAnomaly(ano);
    setSelectedStats(stats);
    setModalOpen(true);
  };

  // Handle Navigation Events
  useEffect(() => {
    if (navEvent && scrollContainerRef.current) {
        const rowIdx = data.data.findIndex(d => Math.abs(d.depth - navEvent.depth) < data.step);
        if (rowIdx !== -1) {
            const scrollPos = (rowIdx / data.data.length) * chartHeight;
            scrollContainerRef.current.scrollTo({
                top: scrollPos - 200, 
                behavior: 'smooth'
            });
        }
    }
  }, [navEvent, chartHeight, data]);

  // Render a Single Track
  const renderTrack = (
    title: string, 
    curves: { key: string, color: string, scale?: 'log' | 'linear', domain?: [number, number], width?: number }[],
    showGrid: boolean = true,
    backgroundSegments?: LithologySegment[]
  ) => (
    <div className="flex-1 min-w-[200px] border-r border-gray-300 relative bg-white flex flex-col">
       <div className="h-12 border-b border-gray-300 bg-gray-50 p-2 flex flex-col justify-center items-center shadow-sm z-10 sticky top-0">
          <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">{title}</span>
          <div className="flex gap-2">
             {curves.map(c => (
                 <div key={c.key} className="flex items-center gap-1">
                     <div className="w-2 h-2 rounded-full" style={{backgroundColor: c.color}}></div>
                     <span className="text-[9px] text-gray-500">{c.key}</span>
                 </div>
             ))}
          </div>
       </div>

       <div className="flex-1 relative">
         <ResponsiveContainer width="100%" height={chartHeight}>
            <LineChart
              layout="vertical"
              data={data.data}
              margin={{ top: 0, right: 10, bottom: 0, left: 10 }}
            >
              <CartesianGrid stroke="#f0f0f0" strokeDasharray="3 3" horizontal={true} vertical={true} />
              <YAxis type="number" dataKey="depth" domain={[data.depthMin, data.depthMax]} interval={0} reversed={true} hide={true} />
              {curves.map((curve, idx) => (
                  <XAxis 
                    key={curve.key} 
                    type="number" 
                    xAxisId={idx} 
                    dataKey={curve.key} 
                    domain={curve.domain || ['auto', 'auto']}
                    scale={curve.scale || 'linear'}
                    hide={true}
                  />
              ))}

              {backgroundSegments && backgroundSegments.map((seg, i) => (
                  <ReferenceArea
                    key={i}
                    y1={seg.start}
                    y2={seg.end}
                    fill={LITHOLOGY_COLORS[seg.lithology] || seg.color || '#f9fafb'}
                    fillOpacity={0.4}
                  />
              ))}

              {navEvent && (
                  <ReferenceLine y={navEvent.depth} stroke="#EF4444" strokeDasharray="3 3" strokeWidth={2} label={{ value: 'TARGET', fill: 'red', fontSize: 10, position: 'insideTopRight' }} />
              )}
              
              {curves.map((curve, idx) => (
                  <Line 
                    key={curve.key}
                    xAxisId={idx}
                    type="monotone" 
                    dataKey={curve.key} 
                    stroke={curve.color} 
                    strokeWidth={curve.width || 1.5} 
                    dot={false} 
                    isAnimationActive={false}
                  />
              ))}

              <Tooltip 
                 trigger="hover"
                 contentStyle={{ fontSize: '11px', padding: '5px' }}
                 labelFormatter={(v) => `Depth: ${v}m`}
                 cursor={{ stroke: 'black', strokeWidth: 1 }}
              />
            </LineChart>
         </ResponsiveContainer>
       </div>
    </div>
  );

  return (
    <>
      <SupportingStatsModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        anomaly={selectedAnomaly}
        stats={selectedStats}
      />
      
      <div className="h-full flex flex-col bg-gray-100">
        <div className="h-10 bg-white border-b border-gray-300 flex items-center justify-between px-4 shrink-0">
            <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-500 uppercase">Scale 1:</span>
                <select 
                  className="text-xs border border-gray-300 rounded px-1 py-0.5"
                  value={Math.round(zoom * 100)}
                  onChange={(e) => setZoom(Number(e.target.value) / 100)}
                >
                    <option value="50">Compact</option>
                    <option value="100">Standard</option>
                    <option value="200">Expanded</option>
                </select>
            </div>
            
            {navEvent && (
              <div className="text-xs text-red-500 flex items-center gap-1 animate-pulse font-bold">
                  Target: {navEvent.depth}m
              </div>
            )}
        </div>

        <div className="flex-1 overflow-auto relative" ref={scrollContainerRef}>
          <div className="flex min-h-full">
              
              {/* Depth Track */}
              <div className="w-16 bg-gray-50 border-r border-gray-300 flex flex-col z-20 sticky left-0 shadow-lg">
                  <div className="h-12 border-b border-gray-300 flex items-center justify-center bg-gray-100 sticky top-0 z-30">
                      <span className="text-xs font-bold text-gray-600">Depth</span>
                  </div>
                  <div className="relative flex-1" style={{height: chartHeight}}>
                      {Array.from({length: Math.ceil((data.depthMax - data.depthMin) / 10)}).map((_, i) => {
                          const depth = data.depthMin + (i * 10);
                          const topPos = (i * 10 / (data.depthMax - data.depthMin)) * 100;
                          return (
                              <div key={i} className="absolute w-full border-t border-gray-300 text-[10px] text-gray-500 text-center pt-1" style={{top: `${topPos}%`}}>
                                  {depth}
                              </div>
                          )
                      })}
                  </div>
              </div>

              {renderTrack(
                  "Lithology", 
                  [
                      { key: 'GAMMA', color: '#10B981', domain: [0, 150] }, 
                      { key: 'ROP', color: '#9CA3AF', domain: [0, 100], width: 1 }   
                  ],
                  true,
                  aiResult?.lithologySegments
              )}

              {renderTrack(
                  "Resistivity (Log)", 
                  [
                      { key: 'RESISTIVITY', color: '#EF4444', scale: 'log', domain: [0.2, 2000], width: 2 }, 
                      { key: 'RES_SHALLOW', color: '#F87171', scale: 'log', domain: [0.2, 2000], width: 1 } 
                  ],
                  true,
                  aiResult?.lithologySegments 
              )}

              {renderTrack(
                  "Gas Analysis", 
                  [
                      { key: 'TOTAL_GAS', color: '#F59E0B', domain: [0, 5000] }, 
                      { key: 'C3_C1', color: '#3B82F6', domain: [0, 0.5] } 
                  ],
                  true
              )}

              {/* Interactive Anomalies Gutter */}
              <div className="w-12 bg-white border-l border-gray-200 relative">
                  {aiResult?.anomalies.map((ano, i) => {
                      const topPct = ((ano.depth - data.depthMin) / (data.depthMax - data.depthMin)) * 100;
                      return (
                          <button 
                            key={i} 
                            className="absolute left-1 w-8 h-8 rounded-full bg-red-100 border border-red-500 flex items-center justify-center text-red-600 text-xs font-bold cursor-pointer z-10 hover:w-64 hover:h-auto hover:rounded-lg hover:z-50 hover:bg-white hover:p-3 hover:shadow-xl transition-all group overflow-hidden text-left"
                            style={{top: `${topPct}%`, transform: 'translateY(-50%)'}}
                            onClick={() => handleAnomalyClick(ano)}
                          >
                              <span className="group-hover:hidden">!</span>
                              <div className="hidden group-hover:block w-full">
                                  <div className="flex justify-between items-center mb-1">
                                      <p className="font-bold text-gray-900">{ano.type}</p>
                                      <span className="bg-red-100 text-red-800 text-[10px] px-1 rounded">z={ano.zScore?.toFixed(1)}</span>
                                  </div>
                                  <p className="text-[11px] text-gray-600 leading-tight">{ano.description}</p>
                                  <p className="text-[10px] text-blue-600 mt-2 font-medium">Click for full stats</p>
                              </div>
                          </button>
                      );
                  })}
              </div>
          </div>
        </div>
      </div>
    </>
  );
};