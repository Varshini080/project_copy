// learningPathService.js
import axios from 'axios';

// API base URL - replace with your actual API URL in production
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? '/api' 
  : 'http://localhost:3000';

/**
 * Fetches the user's learning path data
 * @returns Promise with learning path data
 */
export const getUserLearningPath = async () => {
  try {
    // First, check if we have a learning path in localStorage
    const storedPath = localStorage.getItem('learningPath');
    if (storedPath) {
      try {
        const parsedPath = JSON.parse(storedPath);
        return parsedPath;
      } catch (e) {
        console.error('Error parsing stored learning path:', e);
      }
    }
    
    // If no stored path or parsing failed, try to get from API
    try {
      const response = await axios.get(`${API_BASE_URL}/learning-path`);
      return response.data;
    } catch (apiError) {
      console.warn('API call failed, using mock data:', apiError);
      // If API call fails, return mock data
      return getMockLearningPathData();
    }
  } catch (error) {
    console.error('Error fetching learning path:', error);
    // Return mock data as fallback
    return getMockLearningPathData();
  }
};

/**
 * Generate a learning path based on quiz results
 * @returns Promise with learning path data
 */
export const generateLearningPath = async () => {
  try {
    // Try to get the latest quiz result from localStorage
    const latestQuizResult = localStorage.getItem('latestQuizResult');
    let quizResult = null;
    
    if (latestQuizResult) {
      try {
        quizResult = JSON.parse(latestQuizResult);
      } catch (e) {
        console.error('Error parsing quiz result:', e);
      }
    }
    
    // If we have quiz results, use them to generate a dynamic learning path
    if (quizResult && quizResult.topicPerformance) {
      // Sort topics by score (ascending) to identify weak areas
      const sortedTopics = [...quizResult.topicPerformance].sort((a, b) => a.score - b.score);
      
      // Create a dynamic learning path based on quiz performance
      const dynamicPath = {
        steps: [
          {
            _id: "1",
            title: `${sortedTopics[0]?.topic || 'Fundamentals'} Improvement`,
            description: `Strengthen your knowledge in ${sortedTopics[0]?.topic || 'fundamental concepts'}`,
            completed: false,
            progress: 0,
            level: "Beginner",
            estimatedTimeInDays: 7,
            topics: [sortedTopics[0]?.topic || 'Basics'],
            strength: sortedTopics[0]?.score || 30
          },
          {
            _id: "2",
            title: `${sortedTopics[1]?.topic || 'Intermediate'} Skills`,
            description: `Build on your ${sortedTopics[1]?.topic || 'intermediate'} knowledge`,
            completed: false,
            progress: 0,
            level: "Intermediate",
            estimatedTimeInDays: 14,
            topics: [sortedTopics[1]?.topic || 'Advanced Concepts'],
            strength: sortedTopics[1]?.score || 50
          },
          {
            _id: "3",
            title: `${sortedTopics[2]?.topic || 'Advanced'} Mastery`,
            description: `Master ${sortedTopics[2]?.topic || 'advanced'} concepts and techniques`,
            completed: false,
            progress: 0,
            level: "Advanced",
            estimatedTimeInDays: 21,
            topics: [sortedTopics[2]?.topic || 'Expert Skills'],
            strength: sortedTopics[2]?.score || 70
          }
        ],
        weakAreas: sortedTopics.slice(0, 3).map(topic => ({ 
          topic: topic.topic, 
          score: topic.score 
        })),
        strongAreas: sortedTopics.slice(-3).reverse().map(topic => ({ 
          topic: topic.topic, 
          score: topic.score 
        })),
        recommendedTopics: [
          `${sortedTopics[0]?.topic || 'Basic'} Fundamentals`,
          `${sortedTopics[1]?.topic || 'Intermediate'} Concepts`,
          `${sortedTopics[2]?.topic || 'Advanced'} Techniques`,
          `${sortedTopics[0]?.topic || 'Practice'} Projects`
        ],
        nextMilestone: `Complete the ${sortedTopics[0]?.topic || 'Fundamentals'} Improvement module`
      };
      
      // Save the dynamic learning path to localStorage
      localStorage.setItem('learningPath', JSON.stringify(dynamicPath));
      
      return dynamicPath;
    }
    
    // If no quiz results or API call fails, return mock data
    return getMockLearningPathData();
  } catch (error) {
    console.error('Error generating learning path:', error);
    // Return mock data as fallback
    return getMockLearningPathData();
  }
};

/**
 * Updates the progress of a learning step
 * @param stepId The ID of the step to update
 * @param progress The new progress value (0-100)
 * @returns Promise with updated step
 */
export const updateStepProgress = async (stepId, progress) => {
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
export const completeStep = async (stepId) => {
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
export const getMockLearningPathData = () => {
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

// Export types for TypeScript
export const LearningPathData = {};
export const LearningStep = {};
export const TopicPerformance = {};