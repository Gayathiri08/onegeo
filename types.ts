export interface CurveData {
  depth: number;
  [key: string]: number;
}

export interface WellData {
  fileName: string;
  depthMin: number;
  depthMax: number;
  step: number;
  curves: string[];
  data: CurveData[];
}

export type ViewMode = 'upload' | 'visualize' | 'interpret' | 'chat';

export interface Anomaly {
  depth: number;
  type: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  value?: number;
  zScore?: number;
}

export interface LithologySegment {
  start: number;
  end: number;
  lithology: string;
  color: string; // Hex code for visualization
  confidence: number;
}

export interface StatisticalAnalysis {
  curve: string;
  mean: number;
  min: number;
  max: number;
  std: number;
  count: number;
  method: string;
}

export interface AIInterpretationResult {
  lithologySegments: LithologySegment[];
  anomalies: Anomaly[];
  recommendations: string[];
  summary: string;
  statistics: StatisticalAnalysis[]; // Added for provenance
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

// Navigation action triggered by Chat or Search
export interface NavigationEvent {
  depth: number;
  highlight: boolean;
}