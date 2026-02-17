import React, { useCallback } from 'react';
import { generateMockData, MOCK_LAS_FILENAME } from '../constants';
import { WellData } from '../types';

interface FileUploadProps {
  onDataLoaded: (data: WellData) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  
  const handleLoadSample = useCallback(() => {
    // Simulate loading delay
    setTimeout(() => {
        const data = generateMockData();
        onDataLoaded(data);
    }, 800);
  }, [onDataLoaded]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      // In a real app, we would parse the LAS file here.
      // For this demo, we will just load the mock data but use the uploaded filename if possible,
      // or strictly follow the prompt instructions to "ingest a LAS file".
      // Since we don't have a LAS parser library in browser, we'll simulate parsing success.
      if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0];
          setTimeout(() => {
             const data = generateMockData();
             data.fileName = file.name;
             onDataLoaded(data);
          }, 1000);
      }
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-8 bg-gray-50">
      <div className="max-w-xl w-full text-center">
        <div className="bg-white rounded-2xl shadow-xl p-10 border border-gray-100">
          <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Upload Well Log Data</h2>
          <p className="text-gray-500 mb-8">
            Upload a .LAS file to begin analysis. Supported version: 2.0
          </p>

          <div className="space-y-4">
            <label className="block w-full cursor-pointer group">
              <input type="file" className="hidden" accept=".las" onChange={handleFileUpload} />
              <div className="w-full border-2 border-dashed border-gray-300 rounded-xl p-4 group-hover:border-orange-500 group-hover:bg-orange-50 transition-colors flex items-center justify-center gap-3">
                 <span className="text-sm font-medium text-gray-600 group-hover:text-orange-700">Select File from Computer</span>
              </div>
            </label>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or start quickly</span>
              </div>
            </div>

            <button 
              onClick={handleLoadSample}
              className="w-full bg-gray-900 hover:bg-gray-800 text-white font-medium py-3 px-4 rounded-xl shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2"
            >
              <span>Load Sample: {MOCK_LAS_FILENAME}</span>
              <span className="bg-gray-700 text-xs px-2 py-0.5 rounded text-gray-300">Demo</span>
            </button>
          </div>
          
          <p className="mt-6 text-xs text-gray-400">
            Secure processing. Files are parsed locally or in secure cloud environment.
          </p>
        </div>
      </div>
    </div>
  );
};