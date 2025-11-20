import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import ResumeAnalysis from "./pages/ResumeAnalysis";
import QuizPage from "./pages/QuizPage";
import LearningPathPage from "./pages/LearningPathPage";
import QuestionsPage from "./pages/QuestionsPage";
const ModulePage = React.lazy(() => import("./pages/ModulePage"));
import SignIn from "./pages/Signin";
import SignUp from "./pages/Signup";
import LandingPage from "./pages/LandingPage";

type LearningStep = {
  title: string;
  description: string;
  completed: boolean;
};

//  Utility to check if JWT exists
const isAuthenticated = () => {
  return !!localStorage.getItem("token");
};

//  Protected Route wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/signin" replace />;
  }
  return <>{children}</>;
};

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = React.useState("home");

  const [dashboardData, setDashboardData] = React.useState({
    user: "Varshini",
    resumeUploaded: false,
    progress: 0,
    stats: {
      resumesAnalyzed: 0,
      avgScore: 0,
    },
    recent_activity: [],
    upcoming_tasks: [],
  });

  const [learningPath, setLearningPath] = React.useState<LearningStep[]>([]);

  const fetchLearningPath = async () => {
    try {
      const data: LearningStep[] = [
        { title: "Step 1", description: "Learn HTML", completed: false },
        { title: "Step 2", description: "Learn CSS", completed: false },
        { title: "Step 3", description: "Learn JavaScript", completed: false },
      ];
      setLearningPath(data);
    } catch (error) {
      console.error("Failed to fetch learning path:", error);
    }
  };

  return (
    <Router>
      <Navbar />
     <Routes>
  {/* Landing Page */}
  <Route path="/" element={<LandingPage />} />

  {/* Auth Pages */}
  <Route path="/signin" element={<SignIn />} />
  <Route path="/signup" element={<SignUp />} />

  {/* Pages (no protection for now) */}
  <Route
    path="/dashboard"
    element={
      <Dashboard
        dashboardData={dashboardData}
        setCurrentPage={setCurrentPage}
      />
    }
  />
  <Route path="/resume" element={<ResumeAnalysis />} />
  <Route path="/quiz" element={<QuizPage />} />
  <Route
    path="/learning-path"
    element={
      <LearningPathPage
        learningPath={learningPath}
        fetchLearningPath={fetchLearningPath}
      />
    }
  />
  <Route path="/module/:stepId" element={<React.Suspense fallback={<div>Loading...</div>}><ModulePage /></React.Suspense>} />
  <Route path="/questions" element={<QuestionsPage />} />
</Routes>
    </Router>
  );
};

export default App;
