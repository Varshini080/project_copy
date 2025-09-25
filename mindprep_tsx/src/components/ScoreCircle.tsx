// ScoreCircle.tsx
import React from 'react';

interface ScoreCircleProps {
  score: number;
  size?: string;
}

const ScoreCircle: React.FC<ScoreCircleProps> = ({ score, size = 'w-20 h-20' }) => {
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = `${(score / 100) * circumference} ${circumference}`;

  const colorClass =
    score >= 80 ? 'text-green-500' :
    score >= 60 ? 'text-yellow-500' : 'text-red-500';

  return (
    <div className={`${size} relative`}>
      <svg className="transform -rotate-90 w-full h-full">
        <circle
          cx="50%" cy="50%" r={radius}
          stroke="currentColor" strokeWidth="4" fill="transparent"
          className="text-gray-200"
        />
        <circle
          cx="50%" cy="50%" r={radius}
          stroke="currentColor" strokeWidth="4" fill="transparent"
          strokeDasharray={strokeDasharray}
          className={`${colorClass} transition-all duration-1000 ease-in-out`}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-sm font-bold">{score}%</span>
      </div>
    </div>
  );
};

export default ScoreCircle;
