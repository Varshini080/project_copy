const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');
const auth = require('../middleware/auth');

// Get all quizzes
router.get('/', quizController.getAllQuizzes);

// Get quiz by ID
router.get('/:id', quizController.getQuizById);

// Get quizzes by company
router.get('/company/:company', quizController.getQuizzesByCompany);

// Submit quiz answers
router.post('/:id/submit', quizController.submitQuizAnswers);

// Get user's quiz history
router.get('/history', quizController.getUserQuizHistory);

module.exports = router;