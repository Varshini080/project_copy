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
 * @param quizResultId The ID of the quiz result to base the learning path on
 * @returns Promise with learning path data
 */
export const generateLearningPath = async (quizResultId: string): Promise<LearningPathData> => {
  try {
    const response = await axios.post(`${API_BASE_URL}/learning-path/generate`, { quizResultId });
    return response.data;
  } catch (error) {
    console.error('Error generating learning path:', error);
    throw new Error('Failed to generate learning path');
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