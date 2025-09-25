// src/pages/ModulePage.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ScoreCircle from '../components/ScoreCircle';
import { LearningStep, updateStepProgress, completeStep } from '../services/learningPathService';

const ModulePage: React.FC = () => {
  const { stepId } = useParams<{ stepId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<LearningStep | null>(null);
  const [progress, setProgress] = useState<number>(0);
  
  // Mock content sections for the module
  const [sections] = useState([
    {
      title: 'Introduction',
      content: 'This module will introduce you to the core concepts and help you build a strong foundation.',
      completed: true
    },
    {
      title: 'Key Concepts',
      content: 'Learn the fundamental principles and techniques that are essential for mastery.',
      completed: false
    },
    {
      title: 'Practical Examples',
      content: 'See real-world applications and work through guided examples to reinforce your learning.',
      completed: false
    },
    {
      title: 'Hands-on Exercise',
      content: "Apply what you've learned with a hands-on project that challenges your understanding.",
      completed: false
    },
    {
      title: 'Assessment',
      content: 'Test your knowledge with a quiz to identify areas of strength and opportunities for improvement.',
      completed: false
    }
  ]);

  useEffect(() => {
    const fetchModuleData = async () => {
      try {
        setLoading(true);
        
        // In a real implementation, fetch the specific step data from the API
        // For demo purposes, we'll use mock data
        const mockStep: LearningStep = {
          _id: stepId,
          title: 'JavaScript Essentials',
          description: 'Learn core JavaScript concepts and modern ES6+ features',
          completed: false,
          progress: 40,
          level: 'Beginner',
          estimatedTimeInDays: 14,
          topics: ['JavaScript', 'ES6', 'DOM Manipulation'],
          strength: 40
        };
        
        setStep(mockStep);
        setProgress(mockStep.progress);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching module data:', err);
        setError('Failed to load module data');
        setLoading(false);
      }
    };
    
    if (stepId) {
      fetchModuleData();
    } else {
      setError('Module ID not provided');
      setLoading(false);
    }
  }, [stepId]);

  const handleSectionComplete = (index: number) => {
    const newSections = [...sections];
    newSections[index].completed = true;
    
    // Calculate new progress based on completed sections
    const completedCount = newSections.filter(section => section.completed).length;
    const newProgress = Math.round((completedCount / newSections.length) * 100);
    
    setProgress(newProgress);
    
    // In a real implementation, update the progress on the server
    // if (step?._id) {
    //   updateStepProgress(step._id, newProgress);
    // }
  };

  const handleCompleteModule = () => {
    // In a real implementation, mark the step as completed on the server
    // if (step?._id) {
    //   completeStep(step._id);
    // }
    
    navigate('/learning-path');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#e2e8f0] via-[#ede9fe] to-[#f3e8ff] flex items-center justify-center">
        <div className="text-xl text-purple-600">Loading module content...</div>
      </div>
    );
  }

  if (error || !step) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#e2e8f0] via-[#ede9fe] to-[#f3e8ff] flex items-center justify-center">
        <div className="text-xl text-red-600">{error || 'Module not found'}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e2e8f0] via-[#ede9fe] to-[#f3e8ff] px-4 py-12">
      <div className="max-w-4xl mx-auto">
        {/* Module Header */}
        <div className="flex items-center mb-8">
          <button 
            onClick={() => navigate('/learning-path')} 
            className="mr-4 text-purple-600 hover:text-purple-800 transition-colors"
          >
            ← Back
          </button>
          <h1 className="text-3xl font-bold text-gray-800 flex-1">{step.title}</h1>
          <div className="flex flex-col items-center">
            <ScoreCircle score={progress} size="w-16 h-16" />
            <span className="text-xs mt-1 font-medium">Progress</span>
          </div>
        </div>

        {/* Module Info */}
        <div className="p-6 rounded-2xl backdrop-blur-xl bg-white/30 border border-white/50 shadow-lg mb-8">
          <p className="text-gray-700 mb-4">{step.description}</p>
          
          <div className="flex flex-wrap gap-4 mb-4">
            <div className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
              Level: {step.level}
            </div>
            <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
              Est. Time: {step.estimatedTimeInDays} days
            </div>
            {step.topics.map((topic, index) => (
              <div key={index} className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                {topic}
              </div>
            ))}
          </div>
        </div>

        {/* Module Content */}
        <div className="space-y-6 mb-10">
          {sections.map((section, index) => (
            <div 
              key={index} 
              className={`p-6 rounded-2xl backdrop-blur-xl border shadow-lg transition-all ${section.completed ? 'bg-green-50/30 border-green-100/50' : 'bg-white/30 border-white/50'}`}
            >
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-semibold text-gray-800">{section.title}</h3>
                {section.completed ? (
                  <span className="text-green-600 font-medium flex items-center">
                    <span className="material-icons-outlined mr-1">✓</span> Completed
                  </span>
                ) : (
                  <button 
                    onClick={() => handleSectionComplete(index)} 
                    className="bg-purple-600 text-white px-4 py-1 rounded-lg text-sm font-medium hover:bg-purple-500 transition duration-300"
                  >
                    Mark as Complete
                  </button>
                )}
              </div>
              <p className="text-gray-600">{section.content}</p>
            </div>
          ))}
        </div>

        {/* Complete Module Button */}
        <div className="flex justify-center">
          <button 
            onClick={handleCompleteModule} 
            className="bg-purple-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-purple-500 transition duration-300 shadow-lg"
          >
            Complete Module & Return to Learning Path
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModulePage;