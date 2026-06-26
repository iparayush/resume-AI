import React, { useState } from "react";
import LandingPage from "./components/LandingPage";
import Dashboard from "./components/Dashboard";
import ResumeEditor from "./components/ResumeEditor";
import { MOCK_RESUMES } from "./data/mockResumes";
import { ResumeData } from "./types";

export default function App() {
  const [user, setUser] = useState<{ email: string; name: string } | null>(null);
  const [view, setView] = useState<"landing" | "dashboard" | "editor">("landing");
  const [resumes, setResumes] = useState<ResumeData[]>(MOCK_RESUMES);
  const [selectedResumeId, setSelectedResumeId] = useState<string | null>(null);

  // Authenticate user
  const handleStart = (templateId?: string) => {
    setUser({ email: "alex.miller@email.com", name: "Alex Miller" });
    if (templateId) {
      const newId = `resume-${Date.now()}`;
      const newResume: ResumeData = {
        id: newId,
        fullName: "Alex Miller",
        jobTitle: "Product Designer",
        email: "alex.miller@email.com",
        phone: "(555) 012-3456",
        location: "San Francisco, CA",
        summary: "",
        template: templateId,
        experience: [
          {
            id: `exp-${Date.now()}`,
            companyName: "New Company Inc.",
            jobTitle: "Product Designer",
            location: "San Francisco",
            startDate: "2023",
            endDate: "Present",
            isPresent: true,
            responsibilities: ""
          }
        ],
        education: [
          {
            school: "University of California, Berkeley",
            degree: "B.S. in Cognitive Science",
            duration: "2011 — 2015"
          }
        ],
        skills: ["Strategic Planning", "Team Leadership"],
        atsScore: 35,
        status: "Draft",
        lastUpdated: "Just now"
      };

      setResumes([newResume, ...resumes]);
      setSelectedResumeId(newId);
      setView("editor");
    } else {
      setView("dashboard");
    }
  };

  const handleLogout = () => {
    setUser(null);
    setView("landing");
  };

  // Resume selection and CRUD
  const handleSelectResume = (resumeId: string) => {
    setSelectedResumeId(resumeId);
    setView("editor");
  };

  const handleCreateNew = () => {
    const newId = `resume-${Date.now()}`;
    const newResume: ResumeData = {
      id: newId,
      fullName: "Alex Miller",
      jobTitle: "Product Designer",
      email: "alex.miller@email.com",
      phone: "(555) 012-3456",
      location: "San Francisco, CA",
      summary: "",
      experience: [
        {
          id: `exp-${Date.now()}`,
          companyName: "New Company Inc.",
          jobTitle: "Product Designer",
          location: "San Francisco",
          startDate: "2023",
          endDate: "Present",
          isPresent: true,
          responsibilities: ""
        }
      ],
      education: [
        {
          school: "University of California, Berkeley",
          degree: "B.S. in Cognitive Science",
          duration: "2011 — 2015"
        }
      ],
      skills: ["Strategic Planning", "Team Leadership"],
      atsScore: 35,
      status: "Draft",
      lastUpdated: "Just now"
    };

    setResumes([newResume, ...resumes]);
    setSelectedResumeId(newId);
    setView("editor");
  };

  const handleSaveResume = (updatedResume: ResumeData) => {
    // Dynamically calculate ATS score based on summary length and skill matches
    let score = 35;
    if (updatedResume.summary.length > 50) score += 20;
    if (updatedResume.summary.length > 150) score += 15;
    
    // Add score for experiences
    if (updatedResume.experience.length > 0) {
      score += 15;
      const firstExp = updatedResume.experience[0];
      if (firstExp.responsibilities.length > 50) score += 10;
      if (firstExp.responsibilities.includes("•") || firstExp.responsibilities.includes("\n")) {
        score += 5; // Bullet points formatting
      }
    }

    // Add score for skills
    score += Math.min(updatedResume.skills.length * 5, 25);

    const calculatedScore = Math.min(score, 100);
    const status = calculatedScore >= 75 ? "Completed" : "Draft";

    const savedResume = {
      ...updatedResume,
      atsScore: calculatedScore,
      status: status as any,
      lastUpdated: "Just now"
    };

    setResumes(resumes.map(r => r.id === savedResume.id ? savedResume : r));
  };

  const handleBackToDashboard = () => {
    setView("dashboard");
    setSelectedResumeId(null);
  };

  const activeResume = resumes.find(r => r.id === selectedResumeId);

  // Render correct view
  if (!user || view === "landing") {
    return (
      <LandingPage 
        onStart={handleStart} 
        onViewTemplates={handleStart} 
      />
    );
  }

  if (view === "dashboard") {
    return (
      <Dashboard 
        resumes={resumes} 
        onSelectResume={handleSelectResume} 
        onCreateNew={handleCreateNew} 
        onLogout={handleLogout} 
      />
    );
  }

  if (view === "editor" && activeResume) {
    return (
      <ResumeEditor 
        resume={activeResume} 
        onSave={handleSaveResume} 
        onBackToDashboard={handleBackToDashboard} 
      />
    );
  }

  return null;
}
