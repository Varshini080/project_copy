// LearningPathPage.tsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ScoreCircle from "../components/ScoreCircle";
import { 
  getUserLearningPath, 
  updateStepProgress, 
  completeStep,
  getMockLearningPathData
} from "../services/learningPathService";

// Define interfaces locally
interface TopicPerformance {
  topic: string;
  score: number;
}

interface LearningStep {
  _id: string;
  title: string;
  description: string;
  completed: boolean;
  progress: number;
  level: string;
  estimatedTimeInDays: number;
  topics: string[];
  strength: number;
}

interface LearningPathData {
  steps: LearningStep[];
  weakAreas: TopicPerformance[];
  strongAreas: TopicPerformance[];
  recommendedTopics: string[];
  nextMilestone: string;
}

const LearningPathPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Learning path data
  const [steps, setSteps] = useState<LearningStep[]>([]);
  const [weakAreas, setWeakAreas] = useState<TopicPerformance[]>([]);
  const [strongAreas, setStrongAreas] = useState<TopicPerformance[]>([]);
  const [recommendedTopics, setRecommendedTopics] = useState<string[]>([]);
  const [nextMilestone, setNextMilestone] = useState<string>("");

  // Fetch learning path data
  useEffect(() => {
    const fetchLearningPath = async () => {
      try {
        setLoading(true);
        
        // Check if we have weak topics in localStorage
        const weakTopicsData = localStorage.getItem('weakTopics');
        
        if (weakTopicsData) {
          try {
            const { subject, topics } = JSON.parse(weakTopicsData);
            
            // Generate a dynamic learning path based on weak topics
            const dynamicData = await generateLearningPath(subject, topics);
            
            // Set state with dynamic data
            setSteps(dynamicData.steps);
            setWeakAreas(dynamicData.weakAreas);
            setStrongAreas(dynamicData.strongAreas);
            setRecommendedTopics(dynamicData.recommendedTopics);
            setNextMilestone(dynamicData.nextMilestone);
            setLoading(false);
            return;
          } catch (genError) {
            console.error('Error generating dynamic learning path:', genError);
            // Fall back to mock data if generation fails
          }
        }
        
        // Fallback to mock data if no weak topics or generation fails
        const mockData: LearningPathData = getMockLearningPathData();
        
        // Set state with mock data
        setSteps(mockData.steps);
        setWeakAreas(mockData.weakAreas);
        setStrongAreas(mockData.strongAreas);
        setRecommendedTopics(mockData.recommendedTopics);
        setNextMilestone(mockData.nextMilestone);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching learning path:', err);
        setError('Failed to load learning path data');
        setLoading(false);
      }
    };
    
    fetchLearningPath();
  }, []);

  // Helper function to get color class based on score
  const getColorClass = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#e2e8f0] via-[#ede9fe] to-[#f3e8ff] flex items-center justify-center">
        <div className="text-xl text-purple-600">Loading your personalized learning path...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#e2e8f0] via-[#ede9fe] to-[#f3e8ff] flex items-center justify-center">
        <div className="text-xl text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e2e8f0] via-[#ede9fe] to-[#f3e8ff] px-4 py-12">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-10 text-gray-800 text-center">
          Your Personalized Learning Path
        </h1>

        {/* Strength & Weakness Analysis */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {/* Strengths */}
          <div className="p-6 rounded-2xl backdrop-blur-xl bg-white/30 border border-white/50 shadow-lg">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
              <span className="material-icons-outlined mr-2 text-green-600">⭐</span>
              Your Strengths
            </h2>
            <div className="space-y-4">
              {strongAreas.map((area, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="font-medium text-gray-800">{area.topic}</div>
                    <div className="w-full h-2 bg-gray-200 rounded-lg mt-1">
                      <div
                        style={{ width: `${area.score}%` }}
                        className="h-full rounded-lg bg-green-500 transition-all duration-500"
                      ></div>
                    </div>
                  </div>
                  <div className="ml-4">
                    <ScoreCircle score={area.score} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Weaknesses */}
          <div className="p-6 rounded-2xl backdrop-blur-xl bg-white/30 border border-white/50 shadow-lg">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
              <span className="material-icons-outlined mr-2 text-red-600">⚠️</span>
              Areas to Improve
            </h2>
            <div className="space-y-4">
              {weakAreas.map((area, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="font-medium text-gray-800">{area.topic}</div>
                    <div className="w-full h-2 bg-gray-200 rounded-lg mt-1">
                      <div
                        style={{ width: `${area.score}%` }}
                        className="h-full rounded-lg bg-red-500 transition-all duration-500"
                      ></div>
                    </div>
                  </div>
                  <div className="ml-4">
                    <ScoreCircle score={area.score} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Learning Path Steps */}
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
          Your Learning Journey
        </h2>
        <div className="space-y-6 mb-10">
          {steps.map((step, index) => (
            <div
              key={step._id || index}
              className="p-6 rounded-2xl backdrop-blur-xl bg-white/30 border border-white/50 shadow-lg hover:shadow-xl transition-all"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-800">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 text-sm mb-2">{step.description}</p>
                  
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-purple-600 font-medium">
                      Level: {step.level}
                    </span>
                    <span className="text-sm text-gray-500">
                      Est. Completion: {step.estimatedTimeInDays} days
                    </span>
                  </div>
                </div>
                <div className="ml-4 flex flex-col items-center">
                  <ScoreCircle score={step.strength} size="w-16 h-16" />
                  <span className="text-xs mt-1 font-medium">
                    Strength
                  </span>
                </div>
              </div>

              <div className="w-full h-2 bg-gray-200 rounded-lg mb-3">
                <div
                  style={{ width: `${step.progress}%` }}
                  className="h-full rounded-lg bg-purple-500 transition-all duration-500"
                ></div>
              </div>

              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-600">
                  <span className="font-semibold">Topics covered:</span>{" "}
                  {step.topics.join(", ")}
                </p>
                <button
                  onClick={() => {
                    if (step._id) {
                      // In a real implementation, this would update the step progress
                      // updateStepProgress(step._id, step.progress + 10);
                      navigate(`/module/${step._id}`);
                    }
                  }}
                  className="bg-purple-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-purple-500 transition duration-300"
                >
                  {step.completed ? "Review" : "Start / Continue"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Recommendation & Milestone Box */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Recommended Topics */}
          <div className="p-6 rounded-2xl backdrop-blur-xl bg-white/30 border border-white/50 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <span className="material-icons-outlined mr-2 text-blue-600">📚</span>
              Recommended Topics
            </h3>
            <ul className="space-y-2">
              {recommendedTopics.map((topic, index) => (
                <li key={index} className="flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                  <span className="text-gray-700">{topic}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Next Milestone */}
          <div className="p-6 rounded-2xl backdrop-blur-xl bg-white/30 border border-white/50 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <span className="material-icons-outlined mr-2 text-purple-600">🎯</span>
              Your Next Milestone
            </h3>
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
              <p className="text-gray-700">{nextMilestone}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningPathPage;
