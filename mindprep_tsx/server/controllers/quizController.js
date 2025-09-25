const Quiz = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');
const User = require('../models/User');

// Get all quizzes
exports.getAllQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find().select('title company description');
    return res.status(200).json(quizzes);
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Get quiz by ID
exports.getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Remove correct answers before sending to client
    const clientQuiz = {
      _id: quiz._id,
      title: quiz.title,
      company: quiz.company,
      description: quiz.description,
      questions: quiz.questions.map(q => ({
        _id: q._id,
        question: q.question,
        options: q.options,
        topic: q.topic,
        difficulty: q.difficulty
      }))
    };
    
    return res.status(200).json(clientQuiz);
  } catch (error) {
    console.error('Error fetching quiz:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Get quizzes by company
exports.getQuizzesByCompany = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ company: req.params.company })
      .select('title company description');
    
    return res.status(200).json(quizzes);
  } catch (error) {
    console.error('Error fetching quizzes by company:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Submit quiz answers
exports.submitQuizAnswers = async (req, res) => {
  try {
    const userId = req.user.id;
    const quizId = req.params.id;
    const { answers } = req.body;
    
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Validate answers
    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ message: 'Invalid answers format' });
    }
    
    // Calculate score and topic performance
    let correctCount = 0;
    const processedAnswers = [];
    const topicPerformance = {};
    
    // Create a map of questions by ID for easier lookup
    const questionsMap = {};
    quiz.questions.forEach(question => {
      questionsMap[question._id] = question;
    });
    
    answers.forEach(answer => {
      const question = questionsMap[answer.questionId];
      
      // Skip if question not found
      if (!question) return;
      
      const isCorrect = answer.selectedOption === question.correctAnswer;
      
      if (isCorrect) {
        correctCount++;
      }
      
      // Track topic performance
      if (!topicPerformance[question.topic]) {
        topicPerformance[question.topic] = {
          topic: question.topic,
          correct: 0,
          total: 0
        };
      }
      
      topicPerformance[question.topic].total++;
      if (isCorrect) {
        topicPerformance[question.topic].correct++;
      }
      
      processedAnswers.push({
        questionId: answer.questionId,
        selectedOption: answer.selectedOption,
        isCorrect
      });
    });
    
    const score = Math.round((correctCount / quiz.questions.length) * 100);
    
    // Format topic performance for storage
    const topicPerformanceArray = Object.values(topicPerformance).map(tp => ({
      ...tp,
      score: Math.round((tp.correct / tp.total) * 100)
    }));
    
    // Create quiz result
    const quizResult = new QuizResult({
      user: userId,
      quiz: quizId,
      answers: processedAnswers,
      score,
      topicPerformance: topicPerformanceArray
    });
    
    await quizResult.save();
    
    // Update user stats
    await User.findByIdAndUpdate(userId, {
      $inc: { 'stats.quizzesCompleted': 1 },
      $set: { 'stats.lastActive': Date.now() }
    });
    
    // Return result with detailed feedback
    const result = {
      score,
      correctCount,
      totalQuestions: quiz.questions.length,
      topicPerformance: topicPerformanceArray,
      feedback: generateFeedback(score, topicPerformanceArray)
    };
    
    return res.status(200).json(result);
  } catch (error) {
    console.error('Error submitting quiz answers:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Get user's quiz history
exports.getUserQuizHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const quizHistory = await QuizResult.find({ user: userId })
      .sort({ completedAt: -1 })
      .populate('quiz', 'title company')
      .select('score topicPerformance completedAt');
    
    return res.status(200).json(quizHistory);
  } catch (error) {
    console.error('Error fetching quiz history:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Helper function to generate feedback based on quiz performance
function generateFeedback(score, topicPerformance) {
  let feedback = '';
  
  // Overall performance feedback
  if (score >= 90) {
    feedback = 'Excellent work! You have a strong understanding of the material.';
  } else if (score >= 70) {
    feedback = 'Good job! You have a solid grasp of most concepts.';
  } else if (score >= 50) {
    feedback = 'You\'re making progress, but there\'s room for improvement.';
  } else {
    feedback = 'You should focus on strengthening your fundamentals in this area.';
  }
  
  // Add topic-specific feedback
  const weakTopics = topicPerformance
    .filter(tp => tp.score < 60)
    .map(tp => tp.topic);
  
  if (weakTopics.length > 0) {
    feedback += ` Consider focusing on these areas: ${weakTopics.join(', ')}.';
  }
  
  return feedback;
}