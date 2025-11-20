// DashboardPage.tsx
import React from 'react';


interface DashboardData {
  stats: {
    resumes_analyzed: number;
    quizzes_completed: number;
    learning_progress: number;
    current_streak: number;
  };
  recent_activity: {
    action: string;
    date: string;
    score?: number;
    improvement?: string;
    progress?: string;
  }[];
  upcoming_tasks: string[];
}

interface DashboardPageProps {
  dashboardData: DashboardData;
  setCurrentPage: (page: string) => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ dashboardData, setCurrentPage }) => (
  <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
    {/* Hero Section */}
    <div className="relative bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-20">
      <div className="absolute inset-0 bg-black opacity-20"></div>
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-30"
        style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1565688420536-11a4ddfa246f)' }}
      ></div>
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-5xl font-bold mb-6">
            AI-Powered Placement Prep Platform
          </h1>
          <p className="text-xl text-indigo-100 mb-8 max-w-3xl mx-auto">
            Get personalized resume feedback, practice company-specific quizzes, 
            and follow customized learning paths to land your dream job
          </p>
          <div className="flex justify-center space-x-4">
            <button 
              onClick={() => window.location.href = '/resume'}
              className="bg-white text-indigo-600 px-8 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition duration-300 shadow-lg"
            >
              Analyze Resume
            </button>
            <button 
              onClick={() => setCurrentPage('quiz')}
              className="bg-indigo-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-400 transition duration-300 shadow-lg border-2 border-indigo-300"
            >
              Take Quiz
            </button>
          </div>
        </div>
      </div>
    </div>

    {/* Dashboard Stats */}
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <StatCard value={dashboardData.stats.resumes_analyzed} label="Resumes Analyzed" color="text-indigo-600" />
        <StatCard value={dashboardData.stats.quizzes_completed} label="Quizzes Completed" color="text-green-600" />
        <StatCard value={`${dashboardData.stats.learning_progress}%`} label="Learning Progress" color="text-purple-600" />
        <StatCard value={dashboardData.stats.current_streak} label="Day Streak" color="text-orange-600" />
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ActivityList activities={dashboardData.recent_activity} />
        <UpcomingTasks tasks={dashboardData.upcoming_tasks} />
      </div>
    </div>

    {/* Features Section */}
    <FeaturesSection />
  </div>
);

const StatCard = ({ value, label, color }: { value: string | number; label: string; color: string }) => (
  <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl transition duration-300">
    <div className={`text-3xl font-bold ${color} mb-2`}>{value}</div>
    <div className="text-gray-600">{label}</div>
  </div>
);

const ActivityList = ({ activities }: { activities: DashboardData['recent_activity'] }) => (
  <div className="bg-white rounded-xl shadow-lg p-6">
    <h3 className="text-xl font-semibold mb-6">Recent Activity</h3>
    <div className="space-y-4">
      {activities.map((activity, index) => (
        <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
          <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
          <div className="flex-1">
            <div className="font-medium">{activity.action}</div>
            <div className="text-sm text-gray-500">{activity.date}</div>
          </div>
          <div className="text-sm font-semibold text-green-600">
            {activity.score || activity.improvement || activity.progress}
          </div>
        </div>
      ))}
    </div>
  </div>
);

const UpcomingTasks = ({ tasks }: { tasks: string[] }) => (
  <div className="bg-white rounded-xl shadow-lg p-6">
    <h3 className="text-xl font-semibold mb-6">Upcoming Tasks</h3>
    <div className="space-y-3">
      {tasks.map((task, index) => (
        <div key={index} className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg transition duration-200">
          <input type="checkbox" className="w-4 h-4 text-indigo-600" />
          <span className="flex-1">{task}</span>
        </div>
      ))}
    </div>
  </div>
);

const FeaturesSection = () => (
  <div className="bg-white py-16">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Platform Features</h2>
        <p className="text-lg text-gray-600">Everything you need to ace your placement interviews</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <FeatureCard title="AI Resume Analysis" description="Get detailed feedback on your resume with ATS optimization suggestions" iconColor="indigo" />
        <FeatureCard title="Daily Quizzes" description="Company-specific quizzes to prepare for interviews at top tech companies" iconColor="green" />
        <FeatureCard title="Learning Paths" description="Personalized learning journeys based on your performance and goals" iconColor="purple" />
      </div>
    </div>
  </div>
);

const FeatureCard = ({ title, description, iconColor }: { title: string; description: string; iconColor: string }) => (
  <div className="text-center p-6 rounded-lg hover:shadow-lg transition duration-300">
    <div className={`w-16 h-16 bg-${iconColor}-100 rounded-full flex items-center justify-center mx-auto mb-4`}>
      <svg className={`w-8 h-8 text-${iconColor}-600`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    </div>
    <h3 className="text-xl font-semibold mb-3">{title}</h3>
    <p className="text-gray-600">{description}</p>
  </div>
);

export default DashboardPage;
