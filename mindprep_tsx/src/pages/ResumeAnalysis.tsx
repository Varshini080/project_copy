// ResumeAnalysis.tsx
import React, { useEffect, useState } from 'react';

const ResumeAnalysis: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [iframeError, setIframeError] = useState(false);
  
  useEffect(() => {
    // Set a timeout to hide the loading indicator after the iframe has had time to load
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);
    
    // Check if the AI-Resume-Analyzer is running
    fetch('http://localhost:5173')
      .then(() => {
        setIframeError(false);
      })
      .catch(() => {
        setIframeError(true);
        setIsLoading(false);
      });
    
    return () => clearTimeout(timer);
  }, []);

  if (iframeError) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          <h2 className="text-xl font-bold mb-2">Resume Analyzer Not Available</h2>
          <p>The AI Resume Analyzer service is not running. Please start the service with the following steps:</p>
          <ol className="list-decimal pl-5 mt-2">
            <li>Open a terminal in the AI-Resume-Analyzer folder</li>
            <li>Run <code className="bg-gray-200 px-2 py-1 rounded">npm install</code> (if not already done)</li>
            <li>Run <code className="bg-gray-200 px-2 py-1 rounded">npm run dev</code></li>
            <li>Refresh this page once the service is running</li>
          </ol>
        </div>
        <button 
          onClick={() => window.location.reload()} 
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition-colors"
        >
          Refresh Page
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {isLoading && (
        <div className="flex justify-center items-center h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-indigo-500"></div>
          <p className="ml-4 text-xl font-semibold text-indigo-600">Loading Resume Analyzer...</p>
        </div>
      )}
      
      <iframe 
        src="http://localhost:5173" 
        className={`w-full h-screen border-none ${isLoading ? 'hidden' : 'block'}`}
        title="AI Resume Analyzer"
      />
    </div>
  );
};

export default ResumeAnalysis;
