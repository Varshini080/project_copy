// learningPathService.ts
import axios from 'axios';

// Types
export interface LearningStep {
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

export interface TopicPerformance {
  topic: string;
  score: number;
}

export interface LearningPathData {
  steps: LearningStep[];
  weakAreas: TopicPerformance[];
  strongAreas: TopicPerformance[];
  recommendedTopics: string[];
  nextMilestone: string;
}

// API base URL - replace with your actual API URL in production
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? '/api' 
  : 'http://localhost:3000';

/**
 * Fetches the user's learning path data
 * @returns Promise with learning path data
 */
export const getUserLearningPath = async (): Promise<LearningPathData> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/learning-path`);
    return response.data;
  } catch (error) {
    console.error('Error fetching learning path:', error);
    throw new Error('Failed to fetch learning path data');
  }
};

/**
 * Generate a learning path based on quiz results
 * @param subject The subject of the quiz
 * @param weakTopics Array of topics the user performed poorly on
 * @returns Promise with learning path data
 */
export const generateLearningPath = async (subject?: string, weakTopics?: string[]): Promise<LearningPathData> => {
  try {
    // If subject and weakTopics are provided, use them to generate a learning path
    if (subject && weakTopics && weakTopics.length > 0) {
      // Store the weak topics in localStorage for persistence
      localStorage.setItem('weakTopics', JSON.stringify({
        subject,
        topics: weakTopics,
        timestamp: new Date().toISOString()
      }));
      
      // Create topic performance data from weak topics
      const weakAreas: TopicPerformance[] = weakTopics.map(topic => ({
        topic,
        score: 40 // Default low score for weak areas
      }));
      
      // Create strong areas (topics not in weak areas)
      const allTopics = ['Data Structures', 'Algorithms', 'Operating Systems', 'DBMS', 'Computer Networks'];
      const strongAreas: TopicPerformance[] = allTopics
        .filter(topic => !weakTopics.includes(topic))
        .map(topic => ({
          topic,
          score: 80 // Default high score for strong areas
        }));
      
      // Build steps emphasizing weak topics first
      const steps: LearningStep[] = weakAreas.map((area, idx) => ({
        _id: `dyn-weak-${idx}`,
        title: `${area.topic} Fundamentals`,
        description: `Strengthen core concepts in ${area.topic} based on your recent performance`,
        completed: false,
        progress: 20,
        level: 'Beginner',
        estimatedTimeInDays: 10,
        topics: [area.topic],
        strength: area.score,
      }));
      
      // Add reinforcement steps for strong topics
      strongAreas.forEach((area, idx) => {
        steps.push({
          _id: `dyn-strong-${idx}`,
          title: `${area.topic} Advanced Practice`,
          description: `Maintain momentum in ${area.topic} with challenging exercises`,
          completed: false,
          progress: 60,
          level: 'Intermediate',
          estimatedTimeInDays: 5,
          topics: [area.topic],
          strength: area.score,
        });
      });
      
      const recommendedTopics = weakAreas.map(w => `Revise ${w.topic} key patterns`);
      const nextMilestone = weakAreas[0]
        ? `Complete ${weakAreas[0].topic} Fundamentals`
        : 'Continue your learning journey';
      
      return {
        steps,
        weakAreas,
        strongAreas,
        recommendedTopics,
        nextMilestone,
      };
    }
    
    // Try to get stored weak topics from localStorage
    const storedWeakTopicsRaw = localStorage.getItem('weakTopics');
    if (storedWeakTopicsRaw) {
      const storedData = JSON.parse(storedWeakTopicsRaw);
      if (storedData.topics && storedData.topics.length > 0) {
        // Recursively call with the stored data
        return generateLearningPath(storedData.subject, storedData.topics);
      }
    }
    
    // Fallback to mock data if no weak topics are available
    return getMockLearningPathData();
  } catch (error) {
    console.error('Error generating learning path:', error);
    // Fallback to mock data on any failure
    return getMockLearningPathData();
  }
};

/**
 * Updates the progress of a learning step
 * @param stepId The ID of the step to update
 * @param progress The new progress value (0-100)
 * @returns Promise with updated step
 */
export const updateStepProgress = async (stepId: string, progress: number): Promise<LearningStep> => {
  try {
    const response = await axios.patch(`${API_BASE_URL}/learning-path/step/${stepId}/progress`, { progress });
    return response.data;
  } catch (error) {
    console.error('Error updating step progress:', error);
    throw new Error('Failed to update step progress');
  }
};

/**
 * Marks a learning step as completed
 * @param stepId The ID of the step to complete
 * @returns Promise with updated step
 */
export const completeStep = async (stepId: string): Promise<LearningStep> => {
  try {
    const response = await axios.patch(`${API_BASE_URL}/learning-path/step/${stepId}/complete`);
    return response.data;
  } catch (error) {
    console.error('Error completing step:', error);
    throw new Error('Failed to complete step');
  }
};

/**
 * Get mock learning path data for development
 * @returns Mock learning path data
 */
export const getMockLearningPathData = (): LearningPathData => {
  return {
    steps: [
      {
        _id: "1",
        title: "HTML & CSS Fundamentals",
        description: "Master the building blocks of web development",
        completed: false,
        progress: 65,
        level: "Beginner",
        estimatedTimeInDays: 7,
        topics: ["HTML", "CSS", "Responsive Design"],
        strength: 65
      },
      {
        _id: "2",
        title: "JavaScript Essentials",
        description: "Learn the core concepts of JavaScript programming",
        completed: false,
        progress: 30,
        level: "Intermediate",
        estimatedTimeInDays: 14,
        topics: ["JavaScript", "DOM Manipulation", "ES6+"],
        strength: 30
      },
      {
        _id: "3",
        title: "React Framework",
        description: "Build modern user interfaces with React",
        completed: false,
        progress: 10,
        level: "Advanced",
        estimatedTimeInDays: 21,
        topics: ["React", "Hooks", "State Management"],
        strength: 10
      }
    ],
    weakAreas: [
      { topic: "Algorithms", score: 35 },
      { topic: "Data Structures", score: 40 },
      { topic: "System Design", score: 25 }
    ],
    strongAreas: [
      { topic: "HTML", score: 85 },
      { topic: "CSS", score: 75 },
      { topic: "JavaScript", score: 65 }
    ],
    recommendedTopics: [
      "Binary Trees",
      "Dynamic Programming",
      "Microservices Architecture",
      "RESTful API Design"
    ],
    nextMilestone: "Complete the JavaScript Essentials module"
  };
};