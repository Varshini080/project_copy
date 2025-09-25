// QuizPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateLearningPath } from "../services/learningPathService";
import ScoreCircle from '../components/ScoreCircle';

// Import functions from quizService without interfaces
import { getQuizzesByCompany, submitQuizAnswers } from "../services/quizService";

// Define interfaces locally
interface IQuizQuestion {
  _id: string;
  question: string;
  options: {
    id: string;
    text: string;
  }[];
  correctAnswer: string;
  topic: string;
  difficulty: string;
  explanation: string;
}

interface QuizQuestion extends IQuizQuestion {
  userAnswer?: string;
}

interface Quiz {
  _id: string;
  title: string;
  company: string;
  description: string;
  questions: IQuizQuestion[];
  createdAt: string;
}

interface QuizAnswer {
  questionId: string;
  selectedOption: string;
}

interface QuizResult {
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  topicPerformance: {
    topic: string;
    score: number;
  }[];
}

interface QuizData {
  company: string;
  questions: QuizQuestion[];
  total_questions: number;
  time_limit_minutes: number;
}

const QuizPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  
  const fetchQuiz = async (company: string) => {
    try {
      setLoading(true);
      setError(null);
      
      // Try to get quiz from the API
      try {
        const quiz = await getQuizzesByCompany(company);
        setQuizData({
          _id: quiz._id,
          company: quiz.company,
          questions: quiz.questions.map(q => ({ ...q, userAnswer: undefined })),
          total_questions: quiz.questions.length,
          time_limit_minutes: 30 // Default time limit
        });
        setLoading(false);
        return;
      } catch (apiError) {
        console.warn('API call failed, using mock data:', apiError);
      }
      
      // Fallback to mock data if API fails or returns no quizzes
      const mockQuestions: QuizQuestion[] = [
        {
          _id: "q1",
          question: "What is the primary programming language used at " + company + "?",
          options: [
            { id: "a", text: "JavaScript" },
            { id: "b", text: "Python" },
            { id: "c", text: "Java" },
            { id: "d", text: "C++" },
          ],
          correctAnswer: "b",
          topic: "Programming Languages",
          difficulty: "Medium",
          explanation: "Python is widely used for backend services, data analysis, and machine learning."
        },
        {
          _id: "q2",
          question: "Which data structure would be most efficient for implementing a cache?",
          options: [
            { id: "a", text: "Array" },
            { id: "b", text: "Linked List" },
            { id: "c", text: "Hash Table" },
            { id: "d", text: "Binary Tree" },
          ],
          correctAnswer: "c",
          topic: "Data Structures",
          difficulty: "Medium",
          explanation: "Hash tables provide O(1) average time complexity for lookups, which is ideal for caches."
        },
        {
          _id: "q3",
          question: "What design pattern is commonly used for creating database connections?",
          options: [
            { id: "a", text: "Singleton" },
            { id: "b", text: "Factory" },
            { id: "c", text: "Observer" },
            { id: "d", text: "Decorator" },
          ],
          correctAnswer: "a",
          topic: "Design Patterns",
          difficulty: "Hard",
          explanation: "The Singleton pattern ensures a class has only one instance and provides a global point of access to it."
        },
        {
          _id: "q4",
          question: "Which of these is NOT a principle of RESTful API design?",
          options: [
            { id: "a", text: "Statelessness" },
            { id: "b", text: "Cacheability" },
            { id: "c", text: "Layered System" },
            { id: "d", text: "Persistent Connections" },
          ],
          correctAnswer: "d",
          topic: "API Design",
          difficulty: "Medium",
          explanation: "RESTful APIs are stateless by definition, which means they don't maintain persistent connections."
        },
        {
          _id: "q5",
          question: "What is the time complexity of a binary search?",
          options: [
            { id: "a", text: "O(1)" },
            { id: "b", text: "O(log n)" },
            { id: "c", text: "O(n)" },
            { id: "d", text: "O(n²)" },
          ],
          correctAnswer: "b",
          topic: "Algorithms",
          difficulty: "Easy",
          explanation: "Binary search has a time complexity of O(log n) because it divides the search interval in half with each step."
        },
      ];
      
      setQuizData({
        company: company,
        questions: mockQuestions,
        total_questions: mockQuestions.length,
        time_limit_minutes: 30
      });
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching quiz:', err);
      setError('Failed to load quiz data');
      setLoading(false);
    }
  };

  const handleOptionSelect = (questionId: string, optionId: string) => {
    setQuizData((prevData) => {
      if (!prevData) return prevData;
      return {
        ...prevData,
        questions: prevData.questions.map((q) =>
          q._id === questionId
            ? { ...q, userAnswer: optionId }
            : q
        ),
      };
    });
  };

  const handleSubmit = async () => {
    if (!quizData) return;
    
    try {
      setLoading(true);
      
      // Prepare answers for submission
      const answers: QuizAnswer[] = quizData.questions
        .filter(q => q.userAnswer) // Only include answered questions
        .map(q => ({
          questionId: q._id,
          selectedOption: q.userAnswer || ''
        }));
      
      try {
        // Try to submit answers to the API
        const result = await submitQuizAnswers(quizData.company, answers);
        setQuizResult(result);
        setLoading(false);
        
        // Save the quiz result to localStorage for the learning path to use
        localStorage.setItem('latestQuizResult', JSON.stringify(result));
        
        // Generate a new learning path based on quiz results
        try {
          await generateLearningPath();
        } catch (pathError) {
          console.error('Error generating learning path:', pathError);
        }
        
        return;
      } catch (apiError) {
        console.warn('API submission failed, using mock calculation:', apiError);
      }
      
      // Fallback to mock calculation if API fails
      let score = 0;
      const topicPerformance: {[key: string]: {correct: number, total: number}} = {};
      
      quizData.questions.forEach((q) => {
        // Track topic performance
        if (!topicPerformance[q.topic]) {
          topicPerformance[q.topic] = { correct: 0, total: 0 };
        }
        topicPerformance[q.topic].total++;
        
        if (q.userAnswer === q.correctAnswer) {
          score++;
          topicPerformance[q.topic].correct++;
        }
      });
      
      const percentage = Math.round((score / quizData.questions.length) * 100);
      
      // Create mock result
      const mockResult: QuizResult = {
        _id: 'result-' + Date.now(),
        quiz: {
          _id: quizData._id || 'quiz-1',
          title: quizData.company + ' Assessment',
          company: quizData.company,
          description: 'Technical assessment for ' + quizData.company,
          questions: quizData.questions,
          createdAt: new Date().toISOString()
        },
        score: percentage,
        answers: answers,
        topicPerformance: Object.entries(topicPerformance).map(([topic, data]) => ({
          topic,
          score: Math.round((data.correct / data.total) * 100)
        })),
        completedAt: new Date().toISOString()
      };
      
      setQuizResult(mockResult);
      setLoading(false);
      
      // Save the mock quiz result to localStorage for the learning path to use
      localStorage.setItem('latestQuizResult', JSON.stringify(mockResult));
      
      // Try to generate a learning path even with mock data
      try {
        await generateLearningPath();
      } catch (pathError) {
        console.error('Error generating learning path:', pathError);
      }
      
      console.log(`Score: ${score}/${quizData.questions.length} (${percentage}%)`);
      console.log('Topic Performance:', mockResult.topicPerformance);
    } catch (err) {
      console.error('Error submitting quiz:', err);
      setError('Failed to submit quiz');
      setLoading(false);
    }
  };

  // Show quiz result if available
  if (quizResult) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#e2e8f0] via-[#ede9fe] to-[#f3e8ff] px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Quiz Results</h1>
          
          <div className="p-6 rounded-2xl backdrop-blur-xl bg-white/30 border border-white/50 shadow-lg mb-8">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-800">{quizResult.quiz.title}</h2>
                <p className="text-gray-600">Company: {quizResult.quiz.company}</p>
              </div>
              <div className="text-center">
                <ScoreCircle score={quizResult.score} size="w-24 h-24" />
                <div className="text-sm text-gray-600 mt-2">Your Score</div>
              </div>
            </div>
            
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Topic Performance</h3>
            <div className="space-y-4 mb-6">
              {quizResult.topicPerformance.map((topic, index) => (
                <div key={index}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium text-gray-700">{topic.topic}</span>
                    <span className={`font-medium ${topic.score >= 70 ? 'text-green-600' : topic.score >= 40 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {topic.score}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-lg">
                    <div
                      style={{ width: `${topic.score}%` }}
                      className={`h-full rounded-lg ${topic.score >= 70 ? 'bg-green-500' : topic.score >= 40 ? 'bg-yellow-500' : 'bg-red-500'} transition-all duration-500`}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="flex justify-center space-x-4">
            <button
              onClick={() => navigate('/learning-path')}
              className="bg-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-purple-500 transition duration-300 shadow-lg"
            >
              View Learning Path
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-gray-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-500 transition duration-300 shadow-lg"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e2e8f0] via-[#ede9fe] to-[#f3e8ff] py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Daily Company Quizzes</h1>
          <p className="text-lg text-gray-600">Test your knowledge with company-specific questions</p>
        </div>
        
        {!quizData && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Select a Company</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['Google', 'Microsoft', 'Amazon', 'Meta'].map((company) => (
                <button
                  key={company}
                  onClick={() => fetchQuiz(company)}
                  className="p-4 border-2 border-gray-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition duration-300 text-center"
                >
                  <div className="font-semibold text-gray-900">{company}</div>
                  <div className="text-sm text-gray-500">Daily Quiz</div>
                </button>
              ))}
            </div>
          </div>
        )}
        
        {loading && (
          <div className="text-center py-12">
            <div className="text-xl text-purple-600">Loading...</div>
          </div>
        )}
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}
        
        {quizData && !loading && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">{quizData.company} Daily Quiz</h2>
              <div className="text-sm text-gray-600">
                {quizData.total_questions} questions • {quizData.time_limit_minutes} minutes
              </div>
            </div>
            
            <div className="space-y-6">
              {quizData.questions.map((question, index) => (
                <div key={question._id} className="border rounded-lg p-6">
                  <h3 className="font-semibold text-lg mb-4">
                    {index + 1}. {question.question}
                  </h3>
                  <div className="space-y-3">
                    {question.options.map((option) => (
                      <div 
                        key={option.id}
                        onClick={() => handleOptionSelect(question._id, option.id)}
                        className={`flex items-center space-x-3 cursor-pointer p-3 rounded transition-all ${question.userAnswer === option.id ? 'bg-purple-100 border-2 border-purple-500' : 'hover:bg-gray-50 border border-gray-200'}`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center ${question.userAnswer === option.id ? 'border-purple-500 bg-purple-500' : 'border-gray-400'}`}
                        >
                          {question.userAnswer === option.id && (
                            <div className="w-2 h-2 rounded-full bg-white"></div>
                          )}
                        </div>
                        <span className="text-gray-700">{option.text}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 p-3 bg-blue-50 rounded">
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Topic:</span> {question.topic}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-8 text-center">
              <button 
                onClick={handleSubmit}
                className="bg-purple-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-purple-500 transition duration-300"
              >
                Submit Quiz
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizPage;
