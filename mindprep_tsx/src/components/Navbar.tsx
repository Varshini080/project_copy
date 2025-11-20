import React from "react";
import { Link } from "react-router-dom";

const Navbar: React.FC = () => (
  <nav className="flex items-center justify-between px-6 py-4 bg-white shadow-md">
    <h1 className="text-2xl font-bold text-indigo-600">MindPrep</h1>
    <div className="flex space-x-6 text-sm font-medium">
      <Link to="/dashboard" className="hover:text-indigo-600">Dashboard</Link>
      <Link to="/resume" className="hover:text-indigo-600">Resume Analysis</Link>
      <Link to="/quiz" className="hover:text-indigo-600">Daily Quiz</Link>
      <Link to="/learning-path" className="hover:text-indigo-600">Learning Path</Link>
      <Link to="/questions" className="hover:text-indigo-600">Questions</Link>
    </div>
  </nav>
);

export default Navbar;
