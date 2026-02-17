import React, { useState } from 'react';
import { generateMockData } from '../constants';
import { WellData } from '../types';
import './LandingUpload.css';

interface LandingUploadProps {
  onDataLoaded: (data: WellData) => void;
}

export const LandingUpload: React.FC<LandingUploadProps> = ({ onDataLoaded }) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleLoadSample = () => {
    setIsProcessing(true);
    // Simulate loading delay
    setTimeout(() => {
        const data = generateMockData();
        setIsProcessing(false);
        onDataLoaded(data);
    }, 800);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0];
          setIsProcessing(true);
          setTimeout(() => {
             const data = generateMockData();
             data.fileName = file.name;
             setIsProcessing(false);
             onDataLoaded(data);
          }, 1200);
      }
  };

  return (
    <div className="og-landing">
      <div className="og-landing-inner animate-fade-in-up">
        <div className="og-left">
          <div className="og-logo">1G</div>
          <h1 className="og-title">Upload well log data</h1>
          <p className="og-sub">
            Parse, visualize, and analyze LAS well-log files. Files are processed securely locally or via presigned S3 URLs.
          </p>

          <div className="og-quick">
            <div className="og-step"><strong>1</strong> Upload or load sample LAS file</div>
            <div className="og-step"><strong>2</strong> View log tracks and AI-assisted annotations</div>
            <div className="og-step"><strong>3</strong> Run explainable analysis & export report</div>
          </div>

          <div className="og-actions">
            <label className={`og-btn primary ${isProcessing ? 'opacity-75 cursor-wait' : ''}`}>
              {isProcessing ? 'Processing...' : 'Select LAS file'}
              <input
                type="file"
                accept=".las"
                style={{ display: "none" }}
                onChange={handleFileUpload}
                disabled={isProcessing}
              />
            </label>

            <button 
              className="og-btn ghost" 
              onClick={handleLoadSample}
              disabled={isProcessing}
            >
              Use sample file
            </button>
          </div>

          <p className="og-note">
            Secure processing · Original file saved to S3 (presigned) · No external model call without consent.
          </p>
        </div>

        <aside className="og-right">
          <div className="og-preview-card">
            <div className="og-preview-title">Recent uploads</div>
            <div className="og-empty">No files uploaded yet — try the sample file.</div>
          </div>

          <div className="og-preview-card">
            <div className="og-preview-title">Supported LAS</div>
            <ul className="og-list list-disc">
              <li>LAS version: 2.0 standard</li>
              <li>Depth-indexed curves (DEPT/MD)</li>
              <li>Curves: GAMMA, RESISTIVITY, GAS</li>
            </ul>
          </div>

          <div className="og-preview-card">
            <div className="og-preview-title">Quick demo</div>
            <div className="og-demo">
              <a href="#" onClick={(e) => e.preventDefault()}>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" /></svg>
                Watch 90s demo video
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}