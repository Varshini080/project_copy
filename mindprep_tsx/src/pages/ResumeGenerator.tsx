// src/pages/ResumeGenerator.tsx
import React, { useState } from "react";
import html2pdf from "html2pdf.js";


const ResumeGenerator: React.FC = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    education: "",
    skills: "",
    experience: "",
    projects: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleDownload = () => {
    const element = document.getElementById("resume-preview");
    if (element) {
      html2pdf().from(element).save(`${formData.name}_resume.pdf`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <h1 className="text-3xl font-bold text-center mb-6">Resume Generator</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Input Form */}
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-semibold mb-4">Enter Your Details</h2>
          {["name", "email", "phone"].map((field) => (
            <input
              key={field}
              name={field}
              value={(formData as any)[field]}
              onChange={handleChange}
              placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
              className="w-full p-2 mb-3 border rounded-lg"
            />
          ))}
          {["education", "skills", "experience", "projects"].map((field) => (
            <textarea
              key={field}
              name={field}
              value={(formData as any)[field]}
              onChange={handleChange}
              placeholder={`Enter your ${field}`}
              className="w-full p-2 mb-3 border rounded-lg"
              rows={3}
            />
          ))}
          <button
            onClick={handleDownload}
            className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700"
          >
            Generate PDF
          </button>
        </div>

        {/* Resume Preview */}
        <div
          id="resume-preview"
          className="bg-white p-6 rounded-xl shadow-lg"
        >
          <h2 className="text-2xl font-bold">{formData.name}</h2>
          <p className="text-gray-700">{formData.email} | {formData.phone}</p>
          <hr className="my-3" />

          <h3 className="text-xl font-semibold">Education</h3>
          <p>{formData.education}</p>

          <h3 className="text-xl font-semibold mt-3">Skills</h3>
          <p>{formData.skills}</p>

          <h3 className="text-xl font-semibold mt-3">Experience</h3>
          <p>{formData.experience}</p>

          <h3 className="text-xl font-semibold mt-3">Projects</h3>
          <p>{formData.projects}</p>
        </div>
      </div>
    </div>
  );
};

export default ResumeGenerator;
