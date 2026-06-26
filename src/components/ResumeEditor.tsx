import React, { useState, useEffect } from "react";
import { 
  ArrowLeft, ArrowRight, Sparkles, Plus, Trash2, Download, Check, 
  HelpCircle, Eye, RefreshCw, Briefcase, User, GraduationCap, Code, 
  ChevronRight, Info, AlertCircle, Layout, Send, MessageSquare, Brain
} from "lucide-react";
import { ResumeData, WorkExperience } from "../types";

interface ResumeEditorProps {
  resume: ResumeData;
  onSave: (updatedResume: ResumeData) => void;
  onBackToDashboard: () => void;
}

export default function ResumeEditor({ resume, onSave, onBackToDashboard }: ResumeEditorProps) {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(2); // Default to Step 2 (Professional Summary)
  const [editedResume, setEditedResume] = useState<ResumeData>({ ...resume });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<string>(resume.template || "classic");

  // OpenRouter Chat states
  const [chatInput, setChatInput] = useState("");
  const [chatModel, setChatModel] = useState("google/gemini-3.1-pro-preview");
  const [useThinkingMode, setUseThinkingMode] = useState(true);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [showJdInput, setShowJdInput] = useState(false);
  const [aiMessages, setAiMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([
    {
      role: "assistant",
      content: "Hello! I am your AI Career Coach & Resume Audit assistant, powered by OpenRouter with full Thinking Mode support! Ask me to review your resume, suggest bullet points, analyze keywords, or optimize your content for specific roles."
    }
  ]);

  // Sync state if props change (e.g. load another resume)
  useEffect(() => {
    setEditedResume({ ...resume });
    if (resume.template) {
      setSelectedTemplate(resume.template);
    }
  }, [resume]);

  // Handler for template switching
  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplate(templateId);
    const updated = { ...editedResume, template: templateId };
    setEditedResume(updated);
    onSave(updated);
  };

  const handleSendChatMessage = async (customText?: string) => {
    const promptToSend = customText || chatInput;
    if (!promptToSend.trim() && !customText) return;

    const newUserMessage = { role: "user" as const, content: promptToSend };
    const updatedMessages = [...aiMessages, newUserMessage];
    setAiMessages(updatedMessages);
    if (!customText) setChatInput("");
    setIsChatLoading(true);
    setGenerationError(null);

    try {
      const resumeContext = `
      Current Resume Data:
      Full Name: ${editedResume.fullName}
      Job Title: ${editedResume.jobTitle}
      Email: ${editedResume.email}
      Phone: ${editedResume.phone}
      Location: ${editedResume.location}
      Professional Summary: ${editedResume.summary}
      
      Education:
      ${editedResume.education.map(e => `- ${e.degree} from ${e.school} (${e.duration})`).join("\n")}
      
      Work Experience:
      ${editedResume.experience.map(e => `- ${e.jobTitle} at ${e.companyName} (${e.startDate}):\n${e.responsibilities}`).join("\n")}
      
      Skills: ${editedResume.skills.join(", ")}
      `;

      const systemPrompt = {
        role: "system" as const,
        content: `You are an elite, highly critical AI Career Coach and ATS Audit Assistant. Your task is to provide feedback on the user's resume, make suggestions, or rewrite resume details.
        Always give constructive, highly analytical advice.
        ${useThinkingMode ? "Provide a structured, deep-thought reasoning process for complex requests before presenting your final suggestions." : ""}
        Here is the current state of their resume for your reference:\n${resumeContext}`
      };

      const response = await fetch("/api/openrouter-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [systemPrompt, ...updatedMessages],
          model: chatModel,
          useThinking: useThinkingMode
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to get response from AI Coach");
      }

      const data = await response.json();
      setAiMessages(prev => [...prev, { role: "assistant" as const, content: data.message }]);
    } catch (err: any) {
      console.error(err);
      setGenerationError(err.message || "Something went wrong while connecting to OpenRouter. Please try again.");
    } finally {
      setIsChatLoading(false);
    }
  };

  const parseBoldText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} className="font-extrabold text-slate-900">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  const renderCoachMessageContent = (text: string) => {
    if (!text) return null;
    return text.split("\n").map((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("###")) {
        return <h4 key={idx} className="text-xs font-extrabold text-slate-900 mt-3 mb-1">{trimmed.replace(/^###\s*/, "")}</h4>;
      }
      if (trimmed.startsWith("##")) {
        return <h3 key={idx} className="text-sm font-black text-[#004ac6] mt-4 mb-2">{trimmed.replace(/^##\s*/, "")}</h3>;
      }
      if (trimmed.startsWith("#")) {
        return <h2 key={idx} className="text-base font-black text-slate-955 mt-4 mb-2">{trimmed.replace(/^#\s*/, "")}</h2>;
      }
      if (trimmed.startsWith("* ") || trimmed.startsWith("- ") || trimmed.startsWith("• ")) {
        const cleanText = trimmed.replace(/^[\*\-•]\s*/, "");
        return (
          <ul key={idx} className="list-disc pl-5 my-0.5 text-xs text-slate-700">
            <li>{parseBoldText(cleanText)}</li>
          </ul>
        );
      }
      if (/^\d+\.\s/.test(trimmed)) {
        const cleanText = trimmed.replace(/^\d+\.\s*/, "");
        const number = trimmed.match(/^\d+/)![0];
        return (
          <ol key={idx} className="list-decimal pl-5 my-0.5 text-xs text-slate-700">
            <li value={parseInt(number)}>{parseBoldText(cleanText)}</li>
          </ol>
        );
      }
      if (trimmed === "") {
        return <div key={idx} className="h-1.5"></div>;
      }
      return <p key={idx} className="text-xs text-slate-700 leading-relaxed my-0.5">{parseBoldText(line)}</p>;
    });
  };

  const handleRunAudit = () => {
    handleSendChatMessage("Analyze my entire resume for ATS score, list of keywords, formatting, and impact. Please do a comprehensive review.");
  };

  const handleOptimizeForJd = () => {
    if (!jobDescription.trim()) return;
    handleSendChatMessage(`Review my resume and optimize it specifically against this Target Job Description:\n\n${jobDescription}\n\nList exact changes to make to match the role.`);
    setShowJdInput(false);
    setJobDescription("");
  };

  // Handler for text input changes
  const handleContactChange = (field: keyof ResumeData, value: string) => {
    const updated = { ...editedResume, [field]: value };
    setEditedResume(updated);
    onSave(updated);
  };

  // Step 2: Professional Summary Handlers
  const handleSummaryChange = (val: string) => {
    const updated = { ...editedResume, summary: val };
    setEditedResume(updated);
    onSave(updated);
  };

  // Keyword Chip Toggle
  const toggleSkill = (skill: string) => {
    let updatedSkills = [...editedResume.skills];
    if (updatedSkills.includes(skill)) {
      updatedSkills = updatedSkills.filter(s => s !== skill);
    } else {
      updatedSkills.push(skill);
    }
    const updated = { ...editedResume, skills: updatedSkills };
    setEditedResume(updated);
    onSave(updated);
  };

  // Call API for Professional Summary Generator
  const generateSummary = async () => {
    setIsGenerating(true);
    setGenerationError(null);
    try {
      const response = await fetch("/api/generate-summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: editedResume.summary || "Highly skilled designer and design strategist.",
          jobTitle: editedResume.jobTitle,
          skills: editedResume.skills,
        }),
      });

      let data;
      try {
        data = await response.json();
      } catch (_) {
        throw new Error("Failed to parse response. Please try again.");
      }

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate summary. Please try again.");
      }

      const generatedText = data.summary;

      // Animate typing effect
      let currentIdx = 0;
      const interval = setInterval(() => {
        if (currentIdx <= generatedText.length) {
          handleSummaryChange(generatedText.slice(0, currentIdx));
          currentIdx++;
        } else {
          clearInterval(interval);
          setIsGenerating(false);
        }
      }, 10);
    } catch (err: any) {
      console.error(err);
      setGenerationError(err.message || "Something went wrong.");
      setIsGenerating(false);
    }
  };

  // Step 4: Work Experience Handlers
  const [activeExpId, setActiveExpId] = useState<string>(
    editedResume.experience[0]?.id || ""
  );

  const handleExperienceChange = (expId: string, field: keyof WorkExperience, value: any) => {
    const updatedExperiences = editedResume.experience.map(exp => {
      if (exp.id === expId) {
        return { ...exp, [field]: value };
      }
      return exp;
    });
    const updated = { ...editedResume, experience: updatedExperiences };
    setEditedResume(updated);
    onSave(updated);
  };

  const addExperience = () => {
    const newId = `exp-${Date.now()}`;
    const newExp: WorkExperience = {
      id: newId,
      companyName: "",
      jobTitle: "",
      location: "",
      startDate: "",
      endDate: "",
      isPresent: false,
      responsibilities: ""
    };
    const updated = { 
      ...editedResume, 
      experience: [...editedResume.experience, newExp] 
    };
    setEditedResume(updated);
    setActiveExpId(newId);
    onSave(updated);
  };

  const deleteExperience = (expId: string) => {
    const updatedExperiences = editedResume.experience.filter(exp => exp.id !== expId);
    const updated = { ...editedResume, experience: updatedExperiences };
    setEditedResume(updated);
    if (activeExpId === expId && updatedExperiences.length > 0) {
      setActiveExpId(updatedExperiences[0].id);
    }
    onSave(updated);
  };

  // Call API to Generate Work Experience Bullets
  const generateExperienceBullets = async (expId: string) => {
    const exp = editedResume.experience.find(e => e.id === expId);
    if (!exp) return;

    setIsGenerating(true);
    setGenerationError(null);
    try {
      const response = await fetch("/api/generate-bullets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          responsibilities: exp.responsibilities || "Wrote software code and collaborated with design and product management team.",
          jobTitle: exp.jobTitle || editedResume.jobTitle,
          companyName: exp.companyName,
        }),
      });

      let data;
      try {
        data = await response.json();
      } catch (_) {
        throw new Error("Failed to parse response. Please try again.");
      }

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate bullet points. Please try again.");
      }

      const generatedText = data.bullets;

      // Animate typing effect
      let currentIdx = 0;
      const interval = setInterval(() => {
        if (currentIdx <= generatedText.length) {
          handleExperienceChange(expId, "responsibilities", generatedText.slice(0, currentIdx));
          currentIdx++;
        } else {
          clearInterval(interval);
          setIsGenerating(false);
        }
      }, 8);
    } catch (err: any) {
      console.error(err);
      setGenerationError(err.message || "Something went wrong.");
      setIsGenerating(false);
    }
  };

  // Keyword list options matching screenshot Step 2
  const SUGGESTED_KEYWORDS = [
    "Strategic Planning",
    "Team Leadership",
    "Scalable Architecture",
    "Figma Prototyping",
    "Design Systems",
    "User Research",
    "Cross-functional Collaboration",
    "Agile Methodology",
    "Data Analysis"
  ];

  // Print resume handler
  const handlePrint = () => {
    window.focus();
    setTimeout(() => {
      window.print();
    }, 150);
  };

  // Split bullet responsibilities to render clean print format
  const renderBullets = (respText: string, textClass: string = "text-[11px] text-[#434655]", bulletClass: string = "list-disc pl-5") => {
    if (!respText) return null;
    const lines = respText.split("\n").filter(line => line.trim().length > 0);
    return (
      <ul className={`${bulletClass} mt-1 ${textClass} space-y-1`}>
        {lines.map((line, i) => {
          // Remove leading bullet if present
          const cleanLine = line.replace(/^[•\-\*]\s*/, "");
          return <li key={i} className="leading-relaxed">{cleanLine}</li>;
        })}
      </ul>
    );
  };

  const activeExp = editedResume.experience.find(e => e.id === activeExpId) || editedResume.experience[0];

  return (
    <div className="flex h-screen bg-[#faf8ff] text-[#191b23] overflow-hidden print:bg-white print:h-auto print:overflow-visible print:block">
      {/* Left Workspace Panel */}
      <section className="w-full lg:w-[55%] flex flex-col h-full bg-white border-r border-[#c3c6d7]/30 print:hidden">
        {/* Editor Header / Breadcrumbs */}
        <header className="px-6 py-4 border-b border-[#c3c6d7]/30 flex justify-between items-center bg-[#ededf9]/30">
          <div className="flex items-center gap-3">
            <button 
              onClick={onBackToDashboard}
              className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-[#434655]"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <p className="text-[10px] uppercase font-bold text-[#434655] tracking-widest">Back to Resumes</p>
              <h2 className="text-base font-extrabold text-[#004ac6]">{editedResume.jobTitle || "Untitled Resume"}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#434655] font-semibold">ATS Score:</span>
            <span className={`text-xs font-extrabold ${editedResume.atsScore >= 80 ? "text-emerald-600" : "text-amber-600"}`}>
              {editedResume.atsScore}%
            </span>
          </div>
        </header>

        {/* Step Wizard Progress Header */}
        <div className="px-6 py-3 border-b border-[#c3c6d7]/20 flex justify-start items-center gap-2 md:gap-4 overflow-x-auto text-xs font-semibold bg-slate-50">
          <button 
            onClick={() => setCurrentStep(1)}
            className={`flex items-center gap-1.5 shrink-0 px-2 py-1 rounded-md transition-colors ${currentStep === 1 ? "text-[#004ac6] bg-[#004ac6]/10 font-bold" : "text-[#434655] hover:bg-black/5"}`}
          >
            <span className="w-4 h-4 rounded-full bg-slate-200 text-[#191b23] flex items-center justify-center text-[10px]">1</span>
            <span>Contact</span>
          </button>
          
          <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />

          <button 
            onClick={() => setCurrentStep(2)}
            className={`flex items-center gap-1.5 shrink-0 px-2 py-1 rounded-md transition-colors ${currentStep === 2 ? "text-[#004ac6] bg-[#004ac6]/10 font-bold" : "text-[#434655] hover:bg-black/5"}`}
          >
            <span className="w-4 h-4 rounded-full bg-[#004ac6] text-white flex items-center justify-center text-[10px]">2</span>
            <span>Professional Summary</span>
          </button>

          <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />

          <button 
            onClick={() => setCurrentStep(3)}
            className={`flex items-center gap-1.5 shrink-0 px-2 py-1 rounded-md transition-colors ${currentStep === 3 ? "text-[#004ac6] bg-[#004ac6]/10 font-bold" : "text-[#434655] hover:bg-black/5"}`}
          >
            <span className="w-4 h-4 rounded-full bg-slate-200 text-[#191b23] flex items-center justify-center text-[10px]">3</span>
            <span>Education</span>
          </button>

          <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />

          <button 
            onClick={() => setCurrentStep(4)}
            className={`flex items-center gap-1.5 shrink-0 px-2 py-1 rounded-md transition-colors ${currentStep === 4 ? "text-[#004ac6] bg-[#004ac6]/10 font-bold" : "text-[#434655] hover:bg-black/5"}`}
          >
            <span className="w-4 h-4 rounded-full bg-slate-200 text-[#191b23] flex items-center justify-center text-[10px]">4</span>
            <span>Work Experience</span>
          </button>

          <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />

          <button 
            onClick={() => setCurrentStep(5)}
            className={`flex items-center gap-1.5 shrink-0 px-2 py-1 rounded-md transition-colors ${currentStep === 5 ? "text-[#004ac6] bg-[#004ac6]/10 font-bold" : "text-[#434655] hover:bg-black/5"}`}
          >
            <span className="w-4 h-4 rounded-full bg-slate-200 text-[#191b23] flex items-center justify-center text-[10px]">5</span>
            <span>Skills</span>
          </button>

          <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />

          <button 
            onClick={() => setCurrentStep(6)}
            className={`flex items-center gap-1.5 shrink-0 px-2 py-1 rounded-md transition-colors ${currentStep === 6 ? "text-emerald-700 bg-emerald-50 font-bold" : "text-[#434655] hover:bg-black/5"}`}
          >
            <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">🧠</span>
            <span>AI Thinking Coach</span>
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-grow overflow-y-auto p-6 md:p-8 space-y-6">
          {generationError && (
            <div className="p-4 bg-[#ba1a1a]/10 border border-[#ba1a1a]/20 text-[#ba1a1a] rounded-xl flex gap-3 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{generationError}</span>
            </div>
          )}

          {/* STEP 1: CONTACT INFO */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-[#191b23]">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#434655]">Full Name</label>
                  <input 
                    type="text" 
                    value={editedResume.fullName} 
                    onChange={(e) => handleContactChange("fullName", e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-[#c3c6d7] rounded-xl focus:ring-2 focus:ring-[#004ac6] outline-none text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#434655]">Job Title</label>
                  <input 
                    type="text" 
                    value={editedResume.jobTitle} 
                    onChange={(e) => handleContactChange("jobTitle", e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-[#c3c6d7] rounded-xl focus:ring-2 focus:ring-[#004ac6] outline-none text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#434655]">Email Address</label>
                  <input 
                    type="email" 
                    value={editedResume.email} 
                    onChange={(e) => handleContactChange("email", e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-[#c3c6d7] rounded-xl focus:ring-2 focus:ring-[#004ac6] outline-none text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#434655]">Phone Number</label>
                  <input 
                    type="text" 
                    value={editedResume.phone} 
                    onChange={(e) => handleContactChange("phone", e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-[#c3c6d7] rounded-xl focus:ring-2 focus:ring-[#004ac6] outline-none text-sm"
                  />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-bold text-[#434655]">Location</label>
                  <input 
                    type="text" 
                    value={editedResume.location} 
                    onChange={(e) => handleContactChange("location", e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-[#c3c6d7] rounded-xl focus:ring-2 focus:ring-[#004ac6] outline-none text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: PROFESSIONAL SUMMARY */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 bg-[#004ac6]/10 text-[#004ac6] rounded-lg flex items-center justify-center font-extrabold text-sm">2</span>
                  <h3 className="text-xl font-bold text-[#191b23]">Professional Summary</h3>
                </div>
              </div>

              {/* Your Story Textarea */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <label className="text-xs font-bold text-[#434655]">Your Story</label>
                  <div className="relative group">
                    <Info className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 bg-slate-800 text-white text-[10px] px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none w-56 z-50">
                      Summarize your career highlights, strengths, and unique value proposition in 3-4 sentences.
                    </span>
                  </div>
                </div>
                
                <textarea 
                  rows={6}
                  value={editedResume.summary}
                  onChange={(e) => handleSummaryChange(e.target.value)}
                  placeholder="Write a high-level summary of your professional background, achievements, and goals..."
                  className="w-full p-4 bg-[#f8f9fe] border border-[#c3c6d7] rounded-2xl focus:ring-2 focus:ring-[#004ac6] outline-none text-sm leading-relaxed"
                />
              </div>

              {/* AI assisted summary block */}
              <div className="p-5 bg-gradient-to-br from-[#004ac6]/5 to-[#00687a]/5 border border-[#004ac6]/10 rounded-2xl space-y-4">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white text-[#004ac6] flex items-center justify-center shadow-sm">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-[#191b23]">Stuck for words?</h4>
                    <p className="text-[11px] text-[#434655] leading-relaxed">
                      Generate a customized summary of your career using AI based on your experience.
                    </p>
                  </div>
                </div>
                
                <button 
                  onClick={generateSummary}
                  disabled={isGenerating}
                  className="w-full py-3 bg-[#004ac6] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 hover:brightness-110 shadow-sm disabled:opacity-70 disabled:pointer-events-none transition-all active:scale-[0.98]"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Generating Summary...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Generate</span>
                    </>
                  )}
                </button>
              </div>

              {/* Suggested Keywords Chip Selector */}
              <div className="space-y-3">
                <p className="text-xs font-bold text-[#434655]">Suggested keywords (based on your target job title):</p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_KEYWORDS.map((kw, i) => {
                    const isSelected = editedResume.skills.includes(kw);
                    return (
                      <button
                        key={i}
                        onClick={() => toggleSkill(kw)}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                          isSelected 
                            ? "bg-[#191b23] text-white border-[#191b23]" 
                            : "bg-white text-[#434655] border-[#c3c6d7]/60 hover:bg-slate-50"
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                        <span>{kw}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: EDUCATION */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-[#191b23]">Education History</h3>
              {editedResume.education.map((edu, idx) => (
                <div key={idx} className="p-4 border border-[#c3c6d7]/30 bg-[#f8f9fe] rounded-2xl space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#434655]">School</label>
                      <input 
                        type="text" 
                        value={edu.school}
                        onChange={(e) => {
                          const updatedEdu = [...editedResume.education];
                          updatedEdu[idx].school = e.target.value;
                          const updated = { ...editedResume, education: updatedEdu };
                          setEditedResume(updated);
                          onSave(updated);
                        }}
                        className="w-full px-3 py-2 bg-white border border-[#c3c6d7] rounded-xl text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#434655]">Degree / Certificate</label>
                      <input 
                        type="text" 
                        value={edu.degree}
                        onChange={(e) => {
                          const updatedEdu = [...editedResume.education];
                          updatedEdu[idx].degree = e.target.value;
                          const updated = { ...editedResume, education: updatedEdu };
                          setEditedResume(updated);
                          onSave(updated);
                        }}
                        className="w-full px-3 py-2 bg-white border border-[#c3c6d7] rounded-xl text-sm"
                      />
                    </div>
                    <div className="space-y-1 md:col-span-2">
                      <label className="text-xs font-bold text-[#434655]">Duration</label>
                      <input 
                        type="text" 
                        value={edu.duration}
                        onChange={(e) => {
                          const updatedEdu = [...editedResume.education];
                          updatedEdu[idx].duration = e.target.value;
                          const updated = { ...editedResume, education: updatedEdu };
                          setEditedResume(updated);
                          onSave(updated);
                        }}
                        className="w-full px-3 py-2 bg-white border border-[#c3c6d7] rounded-xl text-sm"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* STEP 4: WORK EXPERIENCE */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 bg-[#004ac6]/10 text-[#004ac6] rounded-lg flex items-center justify-center font-extrabold text-sm">4</span>
                  <h3 className="text-xl font-bold text-[#191b23]">Work Experience</h3>
                </div>
              </div>

              {/* List of experience items */}
              <div className="flex flex-wrap gap-2">
                {editedResume.experience.map((exp, idx) => (
                  <div key={exp.id} className="flex items-center">
                    <button
                      onClick={() => setActiveExpId(exp.id)}
                      className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all border flex items-center gap-2 ${
                        activeExpId === exp.id 
                          ? "bg-[#004ac6]/10 text-[#004ac6] border-[#004ac6]" 
                          : "bg-slate-50 text-[#434655] border-transparent hover:bg-slate-100"
                      }`}
                    >
                      <span>{exp.companyName || `Employer ${idx + 1}`}</span>
                    </button>
                    {editedResume.experience.length > 1 && (
                      <button 
                        onClick={() => deleteExperience(exp.id)}
                        className="p-1 text-[#ba1a1a] hover:bg-[#ba1a1a]/10 rounded-lg ml-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {activeExp && (
                <div className="space-y-4 p-5 bg-[#f8f9fe] border border-[#c3c6d7]/30 rounded-2xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#434655]">Company</label>
                      <input 
                        type="text" 
                        placeholder="Employer name"
                        value={activeExp.companyName}
                        onChange={(e) => handleExperienceChange(activeExp.id, "companyName", e.target.value)}
                        className="w-full px-3.5 py-2 bg-white border border-[#c3c6d7] rounded-xl text-sm"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#434655]">Job Title</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Senior Product Designer"
                        value={activeExp.jobTitle}
                        onChange={(e) => handleExperienceChange(activeExp.id, "jobTitle", e.target.value)}
                        className="w-full px-3.5 py-2 bg-white border border-[#c3c6d7] rounded-xl text-sm"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#434655]">Location</label>
                      <input 
                        type="text" 
                        placeholder="e.g. San Francisco, CA"
                        value={activeExp.location}
                        onChange={(e) => handleExperienceChange(activeExp.id, "location", e.target.value)}
                        className="w-full px-3.5 py-2 bg-white border border-[#c3c6d7] rounded-xl text-sm"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#434655]">Duration</label>
                      <input 
                        type="text" 
                        placeholder="e.g. 2019 — Present"
                        value={activeExp.startDate}
                        onChange={(e) => handleExperienceChange(activeExp.id, "startDate", e.target.value)}
                        className="w-full px-3.5 py-2 bg-white border border-[#c3c6d7] rounded-xl text-sm"
                      />
                    </div>
                  </div>

                  {/* Responsibilities & achievements with Gemini generate bullets */}
                  <div className="space-y-2.5 pt-2">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold text-[#434655]">Responsibilities & Achievements</label>
                      
                      <button
                        onClick={() => generateExperienceBullets(activeExp.id)}
                        disabled={isGenerating}
                        className="px-3.5 py-1.5 border border-[#004ac6] text-[#004ac6] bg-white font-bold rounded-xl text-[11px] flex items-center gap-1.5 hover:bg-[#004ac6]/5 disabled:opacity-70 disabled:pointer-events-none transition-all active:scale-[0.98]"
                      >
                        {isGenerating ? (
                          <>
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            <span>Generating...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3 h-3 text-[#004ac6]" />
                            <span>Generate Bullet Points</span>
                          </>
                        )}
                      </button>
                    </div>

                    <textarea
                      rows={6}
                      value={activeExp.responsibilities}
                      onChange={(e) => handleExperienceChange(activeExp.id, "responsibilities", e.target.value)}
                      placeholder="• Highlight key metrics (e.g. increased revenue by 15%, led a team of 4 engineers...)"
                      className="w-full p-4 bg-white border border-[#c3c6d7] rounded-xl focus:ring-2 focus:ring-[#004ac6] outline-none text-sm leading-relaxed"
                    />
                  </div>
                </div>
              )}

              <button 
                onClick={addExperience}
                className="w-full py-3.5 border-2 border-dashed border-[#c3c6d7] hover:border-[#004ac6] rounded-2xl text-[#434655] hover:text-[#004ac6] font-bold text-xs flex items-center justify-center gap-2 transition-all hover:bg-slate-50"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add Another Experience</span>
              </button>
            </div>
          )}

          {/* STEP 5: SKILLS */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-[#191b23]">Skills & Qualifications</h3>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#434655]">Core Competencies</label>
                <div className="flex flex-wrap gap-2">
                  {editedResume.skills.map((skill, index) => (
                    <span 
                      key={index} 
                      className="px-3 py-1.5 bg-[#004ac6]/10 text-[#004ac6] border border-[#004ac6]/20 rounded-full text-xs font-semibold flex items-center gap-1.5"
                    >
                      <span>{skill}</span>
                      <button 
                        onClick={() => toggleSkill(skill)}
                        className="p-0.5 hover:bg-slate-200 rounded-full text-slate-500"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex gap-2 pt-2">
                  <input 
                    type="text" 
                    placeholder="Add a custom skill..."
                    id="new-skill-input"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        const target = e.currentTarget;
                        if (target.value.trim().length > 0) {
                          toggleSkill(target.value.trim());
                          target.value = "";
                        }
                      }
                    }}
                    className="flex-grow px-4 py-2 bg-slate-50 border border-[#c3c6d7] rounded-xl text-sm"
                  />
                  <button 
                    onClick={() => {
                      const input = document.getElementById("new-skill-input") as HTMLInputElement;
                      if (input && input.value.trim().length > 0) {
                        toggleSkill(input.value.trim());
                        input.value = "";
                      }
                    }}
                    className="px-4 py-2 bg-[#191b23] text-white font-bold rounded-xl text-sm"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: AI DEEP COACH */}
          {currentStep === 6 && (
            <div className="space-y-6 flex flex-col h-[calc(100vh-220px)] max-h-[700px]">
              <div>
                <h3 className="text-xl font-bold text-[#191b23] flex items-center gap-2">
                  <Brain className="w-5 h-5 text-emerald-600" />
                  <span>AI Career Coach & Deep ATS Audit</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Powered by the <strong>OpenRouter API</strong>. Leverage top reasoning models with thinking mode to optimize your resume and clear ATS thresholds.
                </p>
              </div>

              {/* Model & Thinking Configuration Panel */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 flex items-center gap-1">
                    <span>Active OpenRouter Model</span>
                  </label>
                  <select 
                    value={chatModel} 
                    onChange={(e) => setChatModel(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold text-slate-800 outline-none focus:border-[#004ac6]"
                  >
                    <option value="google/gemini-3.1-pro-preview">google/gemini-3.1-pro-preview (High Thinking)</option>
                    <option value="deepseek/deepseek-r1">deepseek/deepseek-r1 (Deep Thinking)</option>
                    <option value="google/gemini-2.5-flash">google/gemini-2.5-flash (Fast General)</option>
                  </select>
                </div>

                <div className="flex flex-col justify-center space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-700">Thinking Mode</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${useThinkingMode ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>
                      {useThinkingMode ? "HIGH THINKING LEVEL" : "Standard Speed"}
                    </span>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer pt-1">
                    <input 
                      type="checkbox" 
                      checked={useThinkingMode}
                      onChange={(e) => setUseThinkingMode(e.target.checked)}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                    />
                    <span className="text-slate-500 font-medium">Use high thinking level & show reasoning</span>
                  </label>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap gap-2">
                <button 
                  onClick={handleRunAudit}
                  disabled={isChatLoading}
                  className="px-4 py-2 bg-[#004ac6]/10 hover:bg-[#004ac6]/15 text-[#004ac6] border border-[#004ac6]/20 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 active:scale-[0.98] disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>📊 Run Full ATS Audit</span>
                </button>

                <button 
                  onClick={() => setShowJdInput(!showJdInput)}
                  className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-100 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 active:scale-[0.98]"
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>🎯 Match to Job Description</span>
                </button>
              </div>

              {/* Job Description Inline Input */}
              {showJdInput && (
                <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2 shadow-sm">
                  <label className="text-xs font-bold text-slate-700 block">Paste Target Job Description</label>
                  <textarea 
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the job requirements here..."
                    className="w-full h-24 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <div className="flex justify-end gap-2 text-xs">
                    <button 
                      onClick={() => setShowJdInput(false)}
                      className="px-3 py-1.5 hover:bg-slate-100 text-slate-500 rounded-lg font-bold"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleOptimizeForJd}
                      disabled={!jobDescription.trim() || isChatLoading}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold disabled:opacity-50"
                    >
                      Analyze Match
                    </button>
                  </div>
                </div>
              )}

              {/* Chat Stream Panel */}
              <div className="flex-grow border border-slate-200 rounded-2xl overflow-hidden flex flex-col bg-slate-50/50">
                {/* Message list */}
                <div className="flex-grow p-4 overflow-y-auto space-y-3 max-h-[360px]">
                  {aiMessages.map((msg, i) => (
                    <div 
                      key={i} 
                      className={`flex gap-3 max-w-[85%] ${msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                    >
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${msg.role === "user" ? "bg-slate-800 text-white" : "bg-emerald-100 text-emerald-700"}`}>
                        {msg.role === "user" ? <User className="w-4 h-4" /> : <Brain className="w-4 h-4" />}
                      </div>

                      <div className={`p-3 rounded-2xl text-xs shadow-sm ${msg.role === "user" ? "bg-slate-900 text-white rounded-tr-none" : "bg-white border border-slate-100 rounded-tl-none text-slate-800"}`}>
                        {msg.role === "user" ? (
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        ) : (
                          <div className="space-y-1">
                            {renderCoachMessageContent(msg.content)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {isChatLoading && (
                    <div className="flex gap-3 max-w-[85%] mr-auto items-center">
                      <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 animate-pulse">
                        <Brain className="w-4 h-4 animate-bounce" />
                      </div>
                      <div className="bg-white border border-slate-100 p-3 rounded-2xl rounded-tl-none text-xs text-slate-500 shadow-sm flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce"></span>
                        <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.2s]"></span>
                        <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.4s]"></span>
                        <span>AI Coach is thinking (High Level Mode)...</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input action bar */}
                <div className="p-3 border-t border-slate-200/60 bg-white flex gap-2 items-center">
                  <input 
                    type="text" 
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleSendChatMessage();
                      }
                    }}
                    placeholder="Ask the Thinking AI Coach anything about your resume..."
                    className="flex-grow px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-1 focus:ring-[#004ac6] focus:border-[#004ac6]"
                  />
                  <button 
                    onClick={() => handleSendChatMessage()}
                    disabled={isChatLoading || !chatInput.trim()}
                    className="p-2.5 bg-[#004ac6] hover:bg-[#004ac6]/90 text-white rounded-xl transition-all disabled:opacity-50 flex items-center justify-center"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Wizard Footer Navigation */}
        <footer className="px-6 py-4 border-t border-[#c3c6d7]/30 flex justify-between items-center bg-[#ededf9]/20">
          <button 
            disabled={currentStep === 1}
            onClick={() => setCurrentStep(prev => (prev - 1) as any)}
            className="text-sm font-bold text-[#434655] hover:text-[#191b23] disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <button 
            onClick={() => {
              if (currentStep < 6) {
                setCurrentStep(prev => (prev + 1) as any);
              } else {
                onBackToDashboard();
              }
            }}
            className="px-6 py-3 bg-[#004ac6] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm hover:brightness-110 active:scale-[0.98] transition-all"
          >
            <span>{currentStep === 6 ? "Save & Return" : "Save & Next"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </footer>
      </section>

      {/* Right Resume Live Preview Panel */}
      <section className="hidden lg:flex flex-col w-[45%] h-full bg-[#faf8ff] p-6 relative overflow-hidden print:flex print:w-full print:h-auto print:p-0 print:bg-white print:overflow-visible print:static">
        {/* Document Action Panel */}
        <header className="flex justify-between items-center mb-4 pb-3 border-b border-[#c3c6d7]/30 print:hidden shrink-0">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#434655]" />
            <span className="text-xs font-bold text-[#434655] uppercase tracking-wider">Preview (PDF Layout)</span>
          </div>

          <button 
            onClick={handlePrint}
            className="px-4 py-2 bg-white hover:bg-slate-50 border border-[#c3c6d7] text-[#004ac6] font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-sm active:scale-[0.98]"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF</span>
          </button>
        </header>

        {/* Template Quick Switcher */}
        <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1.5 border-b border-slate-100 print:hidden shrink-0">
          <div className="flex items-center gap-1 mr-1 text-xs font-bold text-[#434655] uppercase tracking-wide">
            <Layout className="w-3.5 h-3.5 text-[#004ac6]" />
            <span>Template:</span>
          </div>
          {[
            { id: "classic", name: "Classic Executive" },
            { id: "modern", name: "Modern Tech" },
            { id: "minimal", name: "Minimal Clean" },
            { id: "editorial", name: "Editorial Serif" }
          ].map((tmpl) => (
            <button
              key={tmpl.id}
              onClick={() => handleTemplateChange(tmpl.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 border ${
                selectedTemplate === tmpl.id
                  ? "bg-[#004ac6]/10 text-[#004ac6] border-[#004ac6]/30 shadow-xs"
                  : "bg-white text-slate-600 border-slate-200/80 hover:border-slate-300"
              }`}
            >
              {tmpl.name}
            </button>
          ))}
        </div>

        {/* Actual Paper Representation */}
        <div 
          id="resume-paper" 
          className={`flex-grow bg-white border border-[#c3c6d7]/40 shadow-lg p-8 overflow-y-auto text-left select-text print:shadow-none print:border-none print:p-0 print:rounded-none print:overflow-visible print:h-auto print:w-full ${
            selectedTemplate === "classic" ? "font-serif space-y-5 rounded-2xl" :
            selectedTemplate === "modern" ? "font-sans space-y-6 rounded-2xl" :
            selectedTemplate === "minimal" ? "font-sans space-y-4 rounded-2xl text-[11px]" :
            "font-serif space-y-6 rounded-none border-l-8 border-l-slate-800"
          }`}
        >
          {/* Header Info */}
          {selectedTemplate === "classic" && (
            <div className="text-center space-y-1.5 border-b border-slate-100 pb-4">
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 uppercase">
                {editedResume.fullName || "Alex Miller"}
              </h1>
              <p className="text-xs font-bold text-[#004ac6] tracking-wider uppercase">
                {editedResume.jobTitle || "Job Title"}
              </p>
              <div className="flex flex-wrap justify-center items-center gap-x-3 gap-y-1 text-[10px] text-slate-500 font-medium">
                <span>{editedResume.email || "email@address.com"}</span>
                {editedResume.phone && (
                  <>
                    <span className="text-slate-300">•</span>
                    <span>{editedResume.phone}</span>
                  </>
                )}
                {editedResume.location && (
                  <>
                    <span className="text-slate-300">•</span>
                    <span>{editedResume.location}</span>
                  </>
                )}
              </div>
            </div>
          )}

          {selectedTemplate === "modern" && (
            <div className="text-left space-y-2 border-b-2 border-[#004ac6] pb-4 flex flex-col md:flex-row md:justify-between md:items-end gap-3">
              <div>
                <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">
                  {editedResume.fullName || "Alex Miller"}
                </h1>
                <p className="text-sm font-extrabold text-[#004ac6] tracking-wider uppercase">
                  {editedResume.jobTitle || "Job Title"}
                </p>
              </div>
              <div className="flex flex-col text-left md:text-right text-[10px] text-slate-500 font-semibold space-y-0.5 shrink-0">
                <span>{editedResume.email || "email@address.com"}</span>
                {editedResume.phone && <span>{editedResume.phone}</span>}
                {editedResume.location && <span>{editedResume.location}</span>}
              </div>
            </div>
          )}

          {selectedTemplate === "minimal" && (
            <div className="text-left space-y-1.5 border-b border-slate-100 pb-3">
              <div className="flex justify-between items-baseline flex-wrap gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-950">
                  {editedResume.fullName || "Alex Miller"}
                </h1>
                <span className="text-[10px] text-slate-400 font-medium">
                  {editedResume.location}
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                {editedResume.jobTitle || "Job Title"}
              </p>
              <div className="flex gap-4 text-[9px] text-slate-400 font-medium">
                <span>{editedResume.email || "email@address.com"}</span>
                {editedResume.phone && <span>{editedResume.phone}</span>}
              </div>
            </div>
          )}

          {selectedTemplate === "editorial" && (
            <div className="text-left space-y-3 pb-4 border-b-4 border-slate-955">
              <h1 className="text-3xl font-black tracking-tight text-slate-950 italic">
                {editedResume.fullName || "Alex Miller"}
              </h1>
              <div className="flex justify-between items-center flex-wrap gap-2">
                <p className="text-xs font-bold text-slate-700 tracking-widest uppercase">
                  {editedResume.jobTitle || "Job Title"}
                </p>
                <div className="flex gap-2.5 text-[10px] text-slate-500 italic font-medium">
                  <span>{editedResume.email}</span>
                  <span>•</span>
                  <span>{editedResume.phone}</span>
                  {editedResume.location && (
                    <>
                      <span>•</span>
                      <span>{editedResume.location}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Section: Professional Summary */}
          {editedResume.summary && (
            <div className="space-y-1.5">
              {selectedTemplate === "classic" && (
                <h2 className="text-[10px] font-extrabold tracking-widest text-slate-900 uppercase border-b-2 border-slate-900 pb-0.5">
                  Professional Summary
                </h2>
              )}
              {selectedTemplate === "modern" && (
                <h2 className="text-xs font-black tracking-wider text-[#004ac6] uppercase flex items-center gap-1.5">
                  <span className="w-1.5 h-3.5 bg-[#004ac6] rounded-sm inline-block"></span>
                  Professional Summary
                </h2>
              )}
              {selectedTemplate === "minimal" && (
                <h2 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Summary
                </h2>
              )}
              {selectedTemplate === "editorial" && (
                <h2 className="text-sm font-bold tracking-widest text-slate-950 uppercase italic border-b border-slate-300 pb-1">
                  Professional Summary
                </h2>
              )}

              <p className={`leading-relaxed ${
                selectedTemplate === "classic" ? "text-[11px] text-[#434655]" :
                selectedTemplate === "modern" ? "text-xs text-slate-700" :
                selectedTemplate === "minimal" ? "text-[10.5px] text-slate-500" :
                "text-xs text-slate-800 leading-loose"
              }`}>
                {editedResume.summary}
              </p>
            </div>
          )}

          {/* Section: Experience */}
          {editedResume.experience.length > 0 && (
            <div className={selectedTemplate === "minimal" ? "space-y-2.5" : "space-y-3"}>
              {selectedTemplate === "classic" && (
                <h2 className="text-[10px] font-extrabold tracking-widest text-slate-900 uppercase border-b-2 border-slate-900 pb-0.5">
                  Work Experience
                </h2>
              )}
              {selectedTemplate === "modern" && (
                <h2 className="text-xs font-black tracking-wider text-[#004ac6] uppercase flex items-center gap-1.5">
                  <span className="w-1.5 h-3.5 bg-[#004ac6] rounded-sm inline-block"></span>
                  Work Experience
                </h2>
              )}
              {selectedTemplate === "minimal" && (
                <h2 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Experience
                </h2>
              )}
              {selectedTemplate === "editorial" && (
                <h2 className="text-sm font-bold tracking-widest text-slate-950 uppercase italic border-b border-slate-300 pb-1">
                  Experience History
                </h2>
              )}
              
              <div className={selectedTemplate === "minimal" ? "space-y-3" : "space-y-4"}>
                {editedResume.experience.map((exp) => (
                  <div key={exp.id} className="space-y-1">
                    <div className="flex justify-between items-baseline flex-wrap gap-x-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`font-extrabold text-slate-900 ${selectedTemplate === "minimal" ? "text-[10.5px]" : "text-[11px]"}`}>
                          {exp.jobTitle || "Job Title"}
                        </span>
                        {exp.companyName && (
                          <>
                            <span className="text-slate-400 text-xs font-normal">at</span>
                            <span className={`font-bold text-slate-800 ${
                              selectedTemplate === "modern" ? "text-[#004ac6] text-[11px]" : "text-[11px]"
                            }`}>
                              {exp.companyName}
                            </span>
                          </>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 font-semibold text-right shrink-0">
                        <span>{exp.startDate || "Date Range"}</span>
                        {exp.location && <span> | {exp.location}</span>}
                      </div>
                    </div>
                    {renderBullets(
                      exp.responsibilities,
                      selectedTemplate === "classic" ? "text-[11px] text-[#434655]" :
                      selectedTemplate === "modern" ? "text-xs text-slate-700" :
                      selectedTemplate === "minimal" ? "text-[10px] text-slate-500" :
                      "text-xs text-slate-800",
                      selectedTemplate === "modern" ? "list-square pl-5" : "list-disc pl-5"
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section: Education */}
          {editedResume.education.length > 0 && (
            <div className="space-y-2">
              {selectedTemplate === "classic" && (
                <h2 className="text-[10px] font-extrabold tracking-widest text-slate-900 uppercase border-b-2 border-slate-900 pb-0.5">
                  Education
                </h2>
              )}
              {selectedTemplate === "modern" && (
                <h2 className="text-xs font-black tracking-wider text-[#004ac6] uppercase flex items-center gap-1.5">
                  <span className="w-1.5 h-3.5 bg-[#004ac6] rounded-sm inline-block"></span>
                  Education
                </h2>
              )}
              {selectedTemplate === "minimal" && (
                <h2 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Education
                </h2>
              )}
              {selectedTemplate === "editorial" && (
                <h2 className="text-sm font-bold tracking-widest text-slate-950 uppercase italic border-b border-slate-300 pb-1">
                  Academic Credentials
                </h2>
              )}

              <div className="space-y-2">
                {editedResume.education.map((edu, i) => (
                  <div key={i} className="flex justify-between items-baseline flex-wrap gap-x-2">
                    <div>
                      <span className={`font-extrabold text-slate-900 ${selectedTemplate === "minimal" ? "text-[10.5px]" : "text-[11px]"}`}>
                        {edu.degree || "Degree"}
                      </span>
                      {edu.school && (
                        <span className={`font-medium ${
                          selectedTemplate === "minimal" ? "text-[10px] text-slate-500" : "text-[11px] text-slate-700"
                        }`}>
                          {" — "}{edu.school}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 font-semibold shrink-0">{edu.duration}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section: Skills */}
          {editedResume.skills.length > 0 && (
            <div className="space-y-1.5">
              {selectedTemplate === "classic" && (
                <h2 className="text-[10px] font-extrabold tracking-widest text-slate-900 uppercase border-b-2 border-slate-900 pb-0.5">
                  Core Skills
                </h2>
              )}
              {selectedTemplate === "modern" && (
                <h2 className="text-xs font-black tracking-wider text-[#004ac6] uppercase flex items-center gap-1.5">
                  <span className="w-1.5 h-3.5 bg-[#004ac6] rounded-sm inline-block"></span>
                  Core Skills
                </h2>
              )}
              {selectedTemplate === "minimal" && (
                <h2 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Skills
                </h2>
              )}
              {selectedTemplate === "editorial" && (
                <h2 className="text-sm font-bold tracking-widest text-slate-950 uppercase italic border-b border-slate-300 pb-1">
                  Competencies
                </h2>
              )}

              <div className="flex flex-wrap gap-1.5">
                {editedResume.skills.map((skill, index) => (
                  <span 
                    key={index} 
                    className={`px-2 py-0.5 font-bold tracking-tight border ${
                      selectedTemplate === "classic" ? "bg-slate-50 text-slate-800 rounded text-[9px] border-slate-200/50" :
                      selectedTemplate === "modern" ? "bg-[#004ac6]/5 text-[#004ac6] rounded-md text-[10px] border-[#004ac6]/10" :
                      selectedTemplate === "minimal" ? "bg-white text-slate-600 rounded text-[9px] border-slate-200" :
                      "bg-slate-100 text-slate-900 rounded-none text-[10px] border-slate-300 italic"
                    }`}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
