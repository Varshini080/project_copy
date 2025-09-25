import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/dashboard");
    }
  }, [navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
      <h1 className="text-4xl md:text-6xl font-bold mb-6">Welcome to MindPrep</h1>
      <p className="text-lg md:text-xl mb-10 text-center max-w-xl">
        Your personalized placement preparation platform. Sign in to continue your journey or sign up to get started!
      </p>
      <div className="flex space-x-6">
        <Link to="/signin">
          <button className="px-6 py-3 rounded-xl bg-white text-indigo-600 font-semibold shadow-lg hover:bg-gray-100 transition">
            Sign In
          </button>
        </Link>
        <Link to="/signup">
          <button className="px-6 py-3 rounded-xl bg-indigo-700 font-semibold shadow-lg hover:bg-indigo-800 transition">
            Sign Up
          </button>
        </Link>
      </div>
    </div>
  );
};

export default LandingPage;