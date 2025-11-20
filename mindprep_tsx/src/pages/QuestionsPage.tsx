import React, { useState, useEffect } from 'react';
import { type quizService, type IQuizQuestion } from '../services/quizService';

// Define the Option interface for formatted options
interface Option {
  id: string;
  text: string;
}

// Define category types for filtering
type CategoryType = 'subject' | 'company' | 'role';

const QuestionsPage: React.FC = () => {
  const [questions, setQuestions] = useState<IQuizQuestion[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<CategoryType>('subject');
  const [groupedBySubject, setGroupedBySubject] = useState<Record<string, IQuizQuestion[]>>({});
  const [groupedByCompany, setGroupedByCompany] = useState<Record<string, IQuizQuestion[]>>({});
  const [groupedByRole, setGroupedByRole] = useState<Record<string, IQuizQuestion[]>>({});

  useEffect(() => {
    const fetchAllQuestions = async () => {
      try {
        setLoading(true);
        // Fetch subjects dynamically from backend
        const subjects = await quizService.getSubjects();
        
        let allQuestions: IQuizQuestion[] = [];
        
        const results = await Promise.all(
          subjects.map(async (subject: string) => {
            try {
              const questions = await quizService.getQuestionsBySubject(subject);
              return Array.isArray(questions) ? questions : [];
            } catch (_) {
              return [];
            }
          })
        );
        
        // Flatten all questions into a single array
        allQuestions = results.flat();
        setQuestions(allQuestions);
        
        // Group by subject
        const bySubject: Record<string, IQuizQuestion[]> = {};
        allQuestions.forEach(question => {
          const subject = question.subject || 'Uncategorized';
          if (!bySubject[subject]) {
            bySubject[subject] = [];
          }
          bySubject[subject].push(question);
        });
        setGroupedBySubject(bySubject);
        
        // Group by company
        const byCompany: Record<string, IQuizQuestion[]> = {};
        allQuestions.forEach(question => {
          const company = question.company || 'General';
          if (!byCompany[company]) {
            byCompany[company] = [];
          }
          byCompany[company].push(question);
        });
        setGroupedByCompany(byCompany);
        
        // Group by role
        const byRole: Record<string, IQuizQuestion[]> = {};
        allQuestions.forEach(question => {
          const role = question.role || 'All Roles';
          if (!byRole[role]) {
            byRole[role] = [];
          }
          byRole[role].push(question);
        });
        setGroupedByRole(byRole);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching questions:', err);
        setError('Failed to load questions. Please try again later.');
        setLoading(false);
      }
    };

    fetchAllQuestions();
  }, []);

  // Function to format options as objects with id and text
  const formatOptions = (options: string[] | Option[]): Option[] => {
    if (!options || options.length === 0) return [];
    
    // Check if options is already in the correct format
    if (typeof options[0] === 'object' && 'id' in options[0] && 'text' in options[0]) {
      return options as Option[];
    }
    
    // Convert string array to Option array
    return (options as string[]).map((option, index) => ({
      id: String.fromCharCode(97 + index), // a, b, c, d...
      text: option
    }));
  };

  // Function to handle category change
  const handleCategoryChange = (category: CategoryType) => {
    setActiveCategory(category);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  // Get the appropriate grouped data based on active category
  const getGroupedData = () => {
    switch (activeCategory) {
      case 'subject':
        return groupedBySubject;
      case 'company':
        return groupedByCompany;
      case 'role':
        return groupedByRole;
      default:
        return groupedBySubject;
    }
  };

  const groupedData = getGroupedData();
  const categories = Object.keys(groupedData);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e2e8f0] via-[#ede9fe] to-[#f3e8ff] py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-center mb-8">Practice Questions</h1>

        {/* Category tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-lg shadow-md p-1 inline-flex">
            <button
              onClick={() => handleCategoryChange('subject')}
              className={`px-6 py-2 rounded-md font-medium transition-all ${
                activeCategory === 'subject'
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              By Subject
            </button>
            <button
              onClick={() => handleCategoryChange('company')}
              className={`px-6 py-2 rounded-md font-medium transition-all ${
                activeCategory === 'company'
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              By Company
            </button>
            <button
              onClick={() => handleCategoryChange('role')}
              className={`px-6 py-2 rounded-md font-medium transition-all ${
                activeCategory === 'role'
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              By Role
            </button>
          </div>
        </div>

        {categories.length === 0 && !loading && !error && (
          <div className="text-center py-10">
            <p className="text-gray-500 text-lg">No questions available at the moment.</p>
          </div>
        )}

        <div className="space-y-8">
          {categories.map((categoryKey) => (
            <div key={categoryKey} className="bg-white shadow-lg rounded-xl p-6 backdrop-blur-xl bg-white/90 border border-white/50">
              <div className="flex items-center mb-4">
                <h2 className="text-2xl font-semibold text-purple-700 capitalize">{categoryKey}</h2>
                <span className="ml-3 text-sm bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                  {groupedData[categoryKey].length} questions
                </span>
              </div>
              <div className="space-y-6">
                {groupedData[categoryKey].slice(0, 5).map((question) => (
                  <div key={question._id} className="border-l-4 border-purple-500 pl-4 py-3 bg-white rounded-r-lg shadow-sm">
                    <p className="font-medium text-lg mb-3">{question.question}</p>
                    <div className="ml-4 space-y-2">
                      {formatOptions(question.options).map((option) => (
                        <div key={option.id} className="flex items-start">
                          <span className="font-semibold mr-2 text-purple-700">{option.id}.</span>
                          <p>{option.text}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                      <span className={`px-2 py-1 rounded ${
                        question.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                        question.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {question.difficulty}
                      </span>
                      <span className="text-gray-600 bg-gray-100 px-2 py-1 rounded">Topic: {question.topic}</span>
                      {question.company && (
                        <span className="text-blue-600 bg-blue-50 px-2 py-1 rounded">Company: {question.company}</span>
                      )}
                      {question.role && (
                        <span className="text-purple-600 bg-purple-50 px-2 py-1 rounded">Role: {question.role}</span>
                      )}
                    </div>
                  </div>
                ))}
                
                {groupedData[categoryKey].length > 5 && (
                  <div className="text-center text-sm text-gray-500">
                    Showing 5 of {groupedData[categoryKey].length} questions
                  </div>
                )}
              </div>
              <div className="mt-6">
                <button 
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition shadow-md"
                  onClick={() => window.location.href = `/quiz?subject=${encodeURIComponent(categoryKey)}`}
                >
                  Take Quiz on {categoryKey}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuestionsPage;