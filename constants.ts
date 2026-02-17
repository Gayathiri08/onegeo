import { WellData, CurveData } from './types';

export const MOCK_LAS_FILENAME = "Well_Data (las).las";

// Based on the prompt's analysis of the actual file
export const MOCK_DEPTH_START = 8665.0;
export const MOCK_DEPTH_END = 8810.0;
export const MOCK_STEP = 0.5; // Finer step for better visuals
export const MOCK_ROWS = 290;

export const AVAILABLE_CURVES = [
  "Depth", "Time", "HC1", "HC2", "HC3", "TOTAL_GAS", 
  "RAW_NAPH", "C3_C1", "NormC1", "GAMMA", "RESISTIVITY", "RES_SHALLOW", "ROP"
];

// Generate realistic looking mock data matching the specific file constraints
export const generateMockData = (): WellData => {
  const data: CurveData[] = [];
  
  let currentGamma = 45;
  let currentRes = 2.5;
  let currentResShallow = 2.0;
  let currentGas = 100; // units

  for (let i = 0; i < MOCK_ROWS; i++) {
    const depth = MOCK_DEPTH_START + (i * MOCK_STEP);
    
    // Simulate geological trends (random walk with momentum)
    // Lithology Change around 8710 (Shale -> Sand)
    if (depth > 8710 && depth < 8740) {
        // Sandstone: Lower Gamma, Higher Porosity/Gas potential
        currentGamma += (Math.random() - 0.7) * 3; 
    } else {
        // Shale: Higher Gamma
        currentGamma += (Math.random() - 0.3) * 3;
    }

    currentRes += (Math.random() - 0.5) * 0.1;
    currentGas += (Math.random() - 0.5) * 50;

    // Constrain values & Physics
    if (currentGamma < 15) currentGamma = 15; if (currentGamma > 150) currentGamma = 150;
    
    // Resistivity logic: Separation indicates permeability
    if (depth > 8720 && depth < 8730) {
       // Pay zone
       currentRes = 20 + Math.random() * 5;
       currentResShallow = 5 + Math.random() * 2;
       currentGas = 2000 + Math.random() * 1000; // Gas Kick
    } else {
       if (currentRes < 0.2) currentRes = 0.2; 
       currentResShallow = currentRes * 0.8;
       if (currentGas < 20) currentGas = 20;
    }

    const datum: CurveData = {
      depth: parseFloat(depth.toFixed(2)),
      Time: 1000 + i,
      HC1: currentGas * 0.8,
      HC2: currentGas * 0.15,
      HC3: currentGas * 0.05,
      TOTAL_GAS: parseFloat(currentGas.toFixed(2)),
      RAW_NAPH: currentGas * 0.01 + Math.random() * 10,
      C3_C1: (currentGas > 1000) ? 0.15 : 0.02, // Ratio increases in wet gas
      NormC1: 0.9,
      GAMMA: parseFloat(currentGamma.toFixed(2)),
      RESISTIVITY: parseFloat(currentRes.toFixed(2)),
      RES_SHALLOW: parseFloat(currentResShallow.toFixed(2)),
      ROP: 20 + Math.random() * 10
    };

    data.push(datum);
  }

  return {
    fileName: MOCK_LAS_FILENAME,
    depthMin: MOCK_DEPTH_START,
    depthMax: MOCK_DEPTH_END,
    step: MOCK_STEP,
    curves: AVAILABLE_CURVES,
    data: data
  };
};

export const LITHOLOGY_COLORS: Record<string, string> = {
  'Sandstone': '#FFFACD', // LemonChiffon
  'Shale': '#D3D3D3',     // LightGray
  'Limestone': '#E0FFFF', // LightCyan
  'Dolomite': '#E6E6FA',  // Lavender
  'Undefined': '#FFFFFF'
};