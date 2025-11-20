// quizService.ts
import axios from 'axios';

// Define interfaces
export interface IQuizQuestion {
  _id: string;
  question: string;
  options: string[] | {
    id: string;
    text: string;
  }[];
  correctAnswer?: string;
  topic: string;
  difficulty: string;
  explanation?: string;
}
// Define the base URL for API requests
const API_BASE_URL = import.meta.env.PROD
  ? (import.meta.env.VITE_API_BASE_URL || '')
  : 'http://localhost:3000';

// Configure axios with the base URL
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the auth token in requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Service functions
export const quizService = {
  // Get all available subjects
  getSubjects: async () => {
    try {
      const response = await api.get('/api/subjects');
      return response.data.subjects;
    } catch (error) {
      console.error('Error fetching subjects:', error);
      throw error;
    }
  },

  // Get questions by subject
  getQuestionsBySubject: async (subject: string) => {
    try {
      const response = await api.get(`/api/questions/all?subject=${encodeURIComponent(subject)}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching questions for ${subject}:`, error);
      throw error;
    }
  },

  // Submit quiz results
  submitQuizResults: async (quizResult: QuizResult) => {
    try {
      const response = await api.post('/api/questions/results', quizResult);
      return response.data;
    } catch (error) {
      console.error('Error submitting quiz results:', error);
      throw error;
    }
  },

  // Get user quiz history
  getUserQuizHistory: async (userId: string) => {
    try {
      const response = await api.get(`/api/questions/results/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching quiz history:', error);
      throw error;
    }
  }
};

export interface Quiz {
  _id: string;
  title: string;
  company: string;
  description: string;
  questions: IQuizQuestion[];
  createdAt: string;
}

export interface QuizAnswer {
  questionId: string;
  selectedOption: string;
}

export interface QuizResult {
  _id: string;
  quiz: Quiz;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  topicPerformance: {
    topic: string;
    score: number;
  }[];
  answers: QuizAnswer[];
  completedAt: string;
}

/**
 * Get quizzes by subject/company
 * @param subject Subject/company name
 * @returns Promise with quiz data
 */
export const getQuizzesByCompany = async (subject: string): Promise<Quiz> => {
  try {
    // Fetch questions from the backend API (route expects path param)
    const response = await api.get(`/v1/quiz/${encodeURIComponent(subject)}`);

    // Transform the response to match the expected Quiz interface
    const questions = response.data.map((q: any) => ({
      _id: q._id,
      question: q.question, // backend uses 'question'
      options: Array.isArray(q.options)
        ? [
            { id: "a", text: q.options[0] ?? "" },
            { id: "b", text: q.options[1] ?? "" },
            { id: "c", text: q.options[2] ?? "" },
            { id: "d", text: q.options[3] ?? "" }
          ]
        : [],
      // correctAnswer is not provided by API on purpose; validation is server-side
      correctAnswer: "",
      topic: subject,
      difficulty: q.difficulty || "Medium",
      explanation: q.explanation || ""
    }));
    
    // Create a Quiz object
    const quiz: Quiz = {
      _id: new Date().getTime().toString(),
      title: `${subject} Assessment`,
      company: subject,
      description: `Technical assessment for ${subject}`,
      questions: questions,
      createdAt: new Date().toISOString()
    };
    
    return quiz;
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    throw error;
  }
};

/**
 * Submit quiz answers
 * @param subject Subject/company name
 * @param answers Array of answers
 * @returns Promise with quiz result
 */
export const submitQuizAnswers = async (
  subject: string,
  answers: QuizAnswer[]
): Promise<QuizResult> => {
  try {
    // Transform the answers array into the format expected by the backend
    const answersObject: Record<string, string> = {};
    answers.forEach(answer => {
      answersObject[answer.questionId] = answer.selectedOption;
    });
    
    // Submit answers to the backend
    const response = await api.post('/v1/quiz/validate', { 
      subject,
      answers: answersObject
    });
    
    // Transform the response to match the expected QuizResult interface
    const result: QuizResult = {
      _id: new Date().getTime().toString(),
      quiz: {
        _id: new Date().getTime().toString(),
        title: `${subject} Assessment`,
        company: subject,
        description: `Quiz on ${subject}`,
        questions: [],
        createdAt: new Date().toISOString()
      },
      score: (response.data.correctCount / response.data.totalQuestions) * 100,
      correctAnswers: response.data.correctCount,
      totalQuestions: response.data.totalQuestions,
      topicPerformance: [{
        topic: subject,
        score: (response.data.correctCount / response.data.totalQuestions) * 100
      }],
      answers: answers,
      completedAt: new Date().toISOString()
    };
    
    return result;
  } catch (error) {
    console.error('Error submitting quiz answers:', error);
    throw error;
  }
};

/**
 * Get quiz by ID
 * @param quizId Quiz ID
 * @returns Promise with quiz
 */
export const getQuizById = async (quizId: string): Promise<Quiz> => {
  try {
    const response = await api.get(`/v1/quiz/${quizId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching quiz:', error);
    throw error;
  }
};

/**
 * Get quiz history for the current user
 * @returns Promise with array of quiz results
 */
export const getQuizHistory = async (): Promise<QuizResult[]> => {
  try {
    const response = await api.get('/v1/quiz/history');
    return response.data;
  } catch (error) {
    console.error('Error fetching quiz history:', error);
    throw error;
  }
};

