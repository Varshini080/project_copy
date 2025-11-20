// QuizPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { generateLearningPath } from "../services/learningPathService";
import ScoreCircle from '../components/ScoreCircle';

// Import from quizService
import { type quizService, type IQuizQuestion } from "../services/quizService";

interface QuizQuestion extends IQuizQuestion {
  userAnswer?: string;
}

interface QuizAnswer {
  questionId: string;
  selectedOption: string;
}

interface QuizResult {
  score: number;
  correctCount: number;
  totalQuestions: number;
  results: {
    questionId: string;
    correct: boolean;
    correctAnswer: string;
  }[];
  topicPerformance?: {
    topic: string;
    score: number;
  }[];
}

interface QuizData {
  subject: string;
  questions: QuizQuestion[];
  total_questions: number;
  time_limit_minutes: number;
  startTime: Date;
}

const QuizPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get subject from URL query parameters
        const queryParams = new URLSearchParams(location.search);
        const subject = queryParams.get('subject');

        if (!subject) {
          setError('No subject specified');
          setLoading(false);
          return;
        }

        // Fetch questions for the subject
        const questions = await quizService.getQuestionsBySubject(subject);

        if (!questions || questions.length === 0) {
          setError(`No questions available for ${subject}`);
          setLoading(false);
          return;
        }

        // Format questions for quiz
        const formattedQuestions = questions.map(q => ({
          ...q,
          userAnswer: undefined
        }));

        setQuizData({
          subject,
          questions: formattedQuestions,
          total_questions: formattedQuestions.length,
          time_limit_minutes: 30, // Default time limit
          startTime: new Date()
        });

        setLoading(false);
      } catch (err) {
        console.error('Error fetching quiz:', err);
        setError('Failed to load quiz. Please try again later.');
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [location.search]);

  // Handle option selection
  const handleOptionSelect = (questionId: string, optionId: string) => {
    if (!quizData) return;

    // Update selected answers
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionId
    }));

    // Update question with user answer
    const updatedQuestions = quizData.questions.map(q =>
      q._id === questionId ? { ...q, userAnswer: optionId } : q
    );

    setQuizData({
      ...quizData,
      questions: updatedQuestions
    });
  };

  // Handle quiz submission
  const handleSubmitQuiz = async () => {
    if (!quizData) return;

    try {
      setLoading(true);

      // Calculate time taken
      const endTime = new Date();
      const timeTakenMs = endTime.getTime() - quizData.startTime.getTime();
      const timeTakenMinutes = Math.round(timeTakenMs / (1000 * 60));

      // Format answers for submission
      const answers = Object.entries(selectedAnswers).map(([questionId, selectedOption]) => ({
        questionId,
        selectedOption
      }));

      // Submit answers to backend
      const response = await quizService.submitQuizResults(quizData.subject, answers);

      // Calculate topic performance
      const topicPerformance = calculateTopicPerformance(quizData.questions, response.results);

      // Set quiz result
      setQuizResult({
        ...response,
        topicPerformance
      });

      setQuizSubmitted(true);
      setLoading(false);

      // Update learning path based on quiz results
      updateLearningPath(quizData.subject, topicPerformance);
    } catch (err) {
      console.error('Error submitting quiz:', err);
      setError('Failed to submit quiz. Please try again.');
      setLoading(false);
    }
  };

  // Calculate performance by topic
  const calculateTopicPerformance = (questions: QuizQuestion[], results: any[]) => {
    const topicResults: Record<string, { correct: number, total: number }> = {};

    questions.forEach(question => {
      const result = results.find(r => r.questionId === question._id);
      if (!result) return;

      const topic = question.topic;
      if (!topicResults[topic]) {
        topicResults[topic] = { correct: 0, total: 0 };
      }

      topicResults[topic].total++;
      if (result.correct) {
        topicResults[topic].correct++;
      }
    });

    return Object.entries(topicResults).map(([topic, { correct, total }]) => ({
      topic,
      score: total > 0 ? (correct / total) * 100 : 0
    }));
  };

  // Update learning path based on quiz results
  const updateLearningPath = async (subject: string, topicPerformance: { topic: string, score: number }[]) => {
    try {
      // Find weak areas (topics with score < 70%)
      const weakAreas = topicPerformance
        .filter(topic => topic.score < 70)
        .map(topic => topic.topic);

      // Generate new learning path with focus on weak areas
      await generateLearningPath(subject, weakAreas);
    } catch (err) {
      console.error('Error updating learning path:', err);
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
                <h2 className="text-xl font-semibold text-gray-800">{quizData?.subject} Quiz</h2>
              </div>
              <div className="text-center">
                <ScoreCircle score={quizResult.score} size="w-24 h-24" />
                <div className="text-sm text-gray-600 mt-2">Your Score</div>
              </div>
            </div>

            <h3 className="text-lg font-semibold text-gray-800 mb-3">Topic Performance</h3>
            <div className="space-y-4 mb-6">
              {quizResult.topicPerformance?.map((topic, index) => (
                <div key={index}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium text-gray-700">{topic.topic}</span>
                    <span className={`font-medium ${topic.score >= 70 ? 'text-green-600' : topic.score >= 40 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {Math.round(topic.score)}%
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
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Subject Quiz</h1>
          <p className="text-lg text-gray-600">Test your knowledge with subject-specific questions</p>
        </div>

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
              <h2 className="text-2xl font-semibold">{quizData.subject} Quiz</h2>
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
                    {Array.isArray(question.options) && question.options.map((option: any) => {
                      const optionId = option.id || option;
                      const optionText = option.text || option;

                      return (
                        <div
                          key={optionId}
                          onClick={() => handleOptionSelect(question._id, optionId)}
                          className={`flex items-center space-x-3 cursor-pointer p-3 rounded transition-all ${question.userAnswer === optionId ? 'bg-purple-100 border-2 border-purple-500' : 'hover:bg-gray-50 border border-gray-200'}`}
                        >
                          <div
                            className={`w-5 h-5 rounded-full border flex items-center justify-center ${question.userAnswer === optionId ? 'border-purple-500 bg-purple-500' : 'border-gray-400'}`}
                          >
                            {question.userAnswer === optionId && (
                              <div className="w-2 h-2 rounded-full bg-white"></div>
                            )}
                          </div>
                          <span className="text-gray-700">{optionText}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-4 p-3 bg-blue-50 rounded">
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Topic:</span> {question.topic}
                    </p>
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Difficulty:</span> {question.difficulty}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 text-center">
              <button
                onClick={handleSubmitQuiz}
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
