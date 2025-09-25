// ResumePage.tsx
import React from 'react';
import ScoreCircle from '../components/ScoreCircle';

interface SectionData {
  score: number;
  feedback: string;
  suggestions: string[];
}

interface GeneratedImprovements {
  enhanced_summary: string;
  optimized_skills: Record<string, string[]>;
}

interface ResumeAnalysis {
  overall_score: number;
  sections_analysis: Record<string, SectionData>;
  ats_compatibility_score: number;
  improvement_recommendations: string[];
  generated_improvements: GeneratedImprovements;
}

interface ResumePageProps {
  isAnalyzing: boolean;
  uploadProgress: number;
  resumeAnalysis: ResumeAnalysis | null;
  handleFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const ResumePage: React.FC<ResumePageProps> = ({
  isAnalyzing,
  uploadProgress,
  resumeAnalysis,
  handleFileUpload
}) => (
  <div className="min-h-screen bg-gray-50 py-12">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <Header />
      <UploadSection handleFileUpload={handleFileUpload} isAnalyzing={isAnalyzing} uploadProgress={uploadProgress} />
      {resumeAnalysis && (
        <div className="space-y-6">
          <ScoreBlock score={resumeAnalysis.overall_score} />
          <SectionAnalysis sections={resumeAnalysis.sections_analysis} />
          <ATSBreakdown score={resumeAnalysis.ats_compatibility_score} />
          <Improvements recommendations={resumeAnalysis.improvement_recommendations} />
          <AIEnhancements data={resumeAnalysis.generated_improvements} />
        </div>
      )}
    </div>
  </div>
);

const Header = () => (
  <div className="text-center mb-8">
    <h1 className="text-3xl font-bold text-gray-900 mb-4">AI Resume Analysis</h1>
    <p className="text-lg text-gray-600">Upload your resume for detailed AI-powered feedback and ATS optimization</p>
  </div>
);

const UploadSection = ({
  handleFileUpload,
  isAnalyzing,
  uploadProgress
}: {
  handleFileUpload: ResumePageProps['handleFileUpload'];
  isAnalyzing: boolean;
  uploadProgress: number;
}) => (
  <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
    <div className="text-center">
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 hover:border-indigo-400 transition duration-300">
        <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        <p className="text-lg font-medium text-gray-900 mb-2">Drop your resume here or click to browse</p>
        <p className="text-gray-500">Supports PDF, DOC, and TXT files</p>
        <input
          type="file"
          accept=".pdf,.doc,.docx,.txt"
          onChange={handleFileUpload}
          className="hidden"
          id="resume-upload"
        />
        <label htmlFor="resume-upload" className="mt-4 inline-block bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 transition duration-300 cursor-pointer">
          Choose File
        </label>
      </div>
      {isAnalyzing && (
        <div className="mt-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Analyzing resume...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-indigo-600 h-2 rounded-full transition-all duration-300" 
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        </div>
      )}
    </div>
  </div>
);

const ScoreBlock = ({ score }: { score: number }) => (
  <div className="bg-white rounded-lg shadow-lg p-6">
    <h2 className="text-2xl font-semibold mb-6">Analysis Results</h2>
    <div className="flex items-center justify-between">
      <div>
        <h3 className="text-lg font-medium text-gray-900">Overall Resume Score</h3>
        <p className="text-gray-600">Based on content, formatting, and ATS compatibility</p>
      </div>
      <ScoreCircle score={score} size="w-24 h-24" />
    </div>
  </div>
);

const SectionAnalysis = ({ sections }: { sections: Record<string, SectionData> }) => (
  <div className="bg-white rounded-lg shadow-lg p-6">
    <h3 className="text-xl font-semibold mb-6">Section-by-Section Analysis</h3>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {Object.entries(sections).map(([section, data]) => (
        <div key={section} className="border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium capitalize">{section.replace('_', ' ')}</h4>
            <ScoreCircle score={data.score} size="w-12 h-12" />
          </div>
          <p className="text-sm text-gray-600 mb-3">{data.feedback}</p>
          <div className="space-y-1">
            <p className="text-xs font-medium text-gray-700">Suggestions:</p>
            {data.suggestions.map((suggestion, index) => (
              <p key={index} className="text-xs text-gray-600">• {suggestion}</p>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

const ATSBreakdown = ({ score }: { score: number }) => (
  <div className="bg-white rounded-lg shadow-lg p-6">
    <div className="flex items-center justify-between mb-6">
      <div>
        <h3 className="text-xl font-semibold">ATS Compatibility</h3>
        <p className="text-gray-600">How well your resume works with Applicant Tracking Systems</p>
      </div>
      <ScoreCircle score={score} size="w-20 h-20" />
    </div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {['Keywords', 'Formatting', 'Readability', 'File Format'].map((aspect) => (
        <div key={aspect} className="text-center">
          <div className="text-lg font-semibold text-green-600">Good</div>
          <div className="text-sm text-gray-600">{aspect}</div>
        </div>
      ))}
    </div>
  </div>
);

const Improvements = ({ recommendations }: { recommendations: string[] }) => (
  <div className="bg-white rounded-lg shadow-lg p-6">
    <h3 className="text-xl font-semibold mb-4">Recommended Improvements</h3>
    <div className="space-y-3">
      {recommendations.map((recommendation, index) => (
        <div key={index} className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
          <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm text-gray-700">{recommendation}</span>
        </div>
      ))}
    </div>
  </div>
);

const AIEnhancements = ({ data }: { data: GeneratedImprovements }) => (
  <div className="bg-white rounded-lg shadow-lg p-6">
    <h3 className="text-xl font-semibold mb-4">AI-Generated Improvements</h3>
    <div className="space-y-4">
      <div>
        <h4 className="font-medium text-gray-900 mb-2">Enhanced Professional Summary:</h4>
                  <div>
            <h4 className="font-medium text-gray-900 mb-2">Optimized Skills Organization:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(data.optimized_skills).map(([category, skills]) => (
                <div key={category} className="bg-gray-50 p-4 rounded-lg">
                  <h5 className="font-medium text-sm text-gray-900 mb-2">{category}</h5>
                  <div className="flex flex-wrap gap-1">
                    {skills.map((skill, index) => (
                      <span key={index} className="bg-white px-2 py-1 rounded text-xs text-gray-700">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );


export default ResumePage;
