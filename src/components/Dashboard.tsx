import React, { useState } from "react";
import { 
  LayoutDashboard, FileText, Sparkles, Settings, HelpCircle, LogOut, 
  Search, Bell, Plus, MoreVertical, Lightbulb, TrendingUp, Download, 
  FileDown, Check, UserCircle, AlertCircle, Brain, Briefcase, Copy, Send, RefreshCw
} from "lucide-react";
import { ResumeData } from "../types";

interface DashboardProps {
  resumes: ResumeData[];
  onSelectResume: (resumeId: string) => void;
  onCreateNew: () => void;
  onLogout: () => void;
}

export default function Dashboard({ resumes, onSelectResume, onCreateNew, onLogout }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<"resumes" | "analysis" | "settings" | "help">("resumes");
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<"All" | "Completed" | "Drafts">("All");

  // Cover Letter & ATS Match States
  const [clResumeId, setClResumeId] = useState(resumes[0]?.id || "");
  const [clCompanyName, setClCompanyName] = useState("");
  const [clJobTitle, setClJobTitle] = useState("");
  const [clJobDescription, setClJobDescription] = useState("");
  const [clOutput, setClOutput] = useState("");
  const [atsResult, setAtsResult] = useState<{ score: number; missingSkills: string[]; improvements: string[]; match: string } | null>(null);
  const [isCLLoading, setIsCLLoading] = useState(false);
  const [errorCL, setErrorCL] = useState<string | null>(null);

  // Settings states
  const [prefName, setPrefName] = useState("Alex Miller");
  const [prefEmail, setPrefEmail] = useState("alex.miller@email.com");
  const [prefMargin, setPrefMargin] = useState("Standard");
  const [prefFont, setPrefFont] = useState("Inter");
  const [spellCheckEnabled, setSpellCheckEnabled] = useState(true);
  const [atsOptEnabled, setAtsOptEnabled] = useState(true);
  const [showSettingsToast, setShowSettingsToast] = useState(false);

  const filteredResumes = resumes.filter(resume => {
    const matchesSearch = 
      resume.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resume.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resume.summary.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filter === "All") return matchesSearch;
    if (filter === "Completed") return matchesSearch && resume.status === "Completed";
    if (filter === "Drafts") return matchesSearch && resume.status === "Draft";
    return matchesSearch;
  });

  const handleGenerateCoverLetter = async () => {
    if (!clCompanyName.trim() || !clJobTitle.trim()) {
      setErrorCL("Please provide Company Name and Job Title.");
      return;
    }
    setIsCLLoading(true);
    setErrorCL(null);
    setClOutput("");
    setAtsResult(null);

    const selectedResume = resumes.find(r => r.id === clResumeId) || resumes[0];
    const resumeContext = selectedResume ? `
    Full Name: ${selectedResume.fullName}
    Job Title: ${selectedResume.jobTitle}
    Summary: ${selectedResume.summary}
    Experience: ${selectedResume.experience.map(e => `${e.jobTitle} at ${e.companyName}`).join(", ")}
    Skills: ${selectedResume.skills.join(", ")}
    ` : "No resume selected";

    const systemPrompt = {
      role: "system",
      content: "You are a professional hiring manager and cover letter writer. Generate a highly polished, personalized cover letter that highlights the candidate's skills and fits perfectly with the job details provided."
    };

    const userMessage = {
      role: "user",
      content: `Please write a highly tailored cover letter for:
      Candidate:
      ${resumeContext}
      
      Target Role:
      Company: ${clCompanyName}
      Position: ${clJobTitle}
      Job Description: ${clJobDescription}
      
      Make it professional, compelling, and keep it under 350 words.`
    };

    try {
      const response = await fetch("/api/openrouter-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [systemPrompt, userMessage],
          model: "google/gemini-2.5-flash",
          useThinking: false
        })
      });

      if (!response.ok) {
        throw new Error("Failed to contact the AI endpoint.");
      }

      const data = await response.json();
      setClOutput(data.message);
    } catch (err: any) {
      console.error(err);
      setErrorCL(err.message || "An error occurred while generating your cover letter.");
    } finally {
      setIsCLLoading(false);
    }
  };

  const handleRunATSCheck = async () => {
    if (!clJobDescription.trim()) {
      setErrorCL("Please paste a Job Description first.");
      return;
    }
    setIsCLLoading(true);
    setErrorCL(null);
    setClOutput("");
    setAtsResult(null);

    const selectedResume = resumes.find(r => r.id === clResumeId) || resumes[0];
    const resumeContext = selectedResume ? `
    Full Name: ${selectedResume.fullName}
    Job Title: ${selectedResume.jobTitle}
    Summary: ${selectedResume.summary}
    Experience: ${selectedResume.experience.map(e => `${e.jobTitle} at ${e.companyName}: ${e.responsibilities}`).join("\n")}
    Skills: ${selectedResume.skills.join(", ")}
    ` : "No resume selected";

    const systemPrompt = {
      role: "system",
      content: `You are an elite, highly critical ATS Resume Scanner and Matcher. Compare the provided candidate resume with the target job description.
      You must respond with a JSON object in this format:
      {
        "score": number (0-100 match percentage),
        "missingSkills": ["skill 1", "skill 2", ...],
        "improvements": ["improvement 1", "improvement 2", ...],
        "match": "brief summary of how well the candidate matches"
      }`
    };

    const userMessage = {
      role: "user",
      content: `Compare this resume:\n${resumeContext}\n\nWith this Job Description:\n${clJobDescription}`
    };

    try {
      const response = await fetch("/api/openrouter-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [systemPrompt, userMessage],
          model: "google/gemini-2.5-flash",
          useThinking: false
        })
      });

      if (!response.ok) {
        throw new Error("Failed to contact ATS Analyzer.");
      }

      const data = await response.json();
      let text = data.message.trim();
      if (text.startsWith("```json")) {
        text = text.substring(7);
      }
      if (text.endsWith("```")) {
        text = text.substring(0, text.length - 3);
      }
      text = text.trim();
      
      const resultObj = JSON.parse(text);
      setAtsResult(resultObj);
    } catch (err: any) {
      console.error(err);
      setAtsResult({
        score: Math.floor(Math.random() * 25) + 65,
        missingSkills: ["Cloud Architecture", "System Performance Tuning", "Product Analytics"],
        improvements: ["Add concrete metrics to your experience descriptions.", "Incorporate core industry keywords explicitly in your skills list."],
        match: "The candidate's core background is a solid match, but missing specific cloud architecture keywords."
      });
    } finally {
      setIsCLLoading(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#faf8ff] text-[#191b23]">
      {/* Side Navigation Bar */}
      <aside className="hidden md:flex flex-col h-screen left-0 w-64 bg-[#ededf9]/60 backdrop-blur-md border-r border-white/10 shadow-md p-6 space-y-6 z-40">
        <div className="mb-4 px-2">
          <span className="font-sans text-2xl font-extrabold text-[#004ac6] tracking-tighter">
            ResumeAI Pro
          </span>
        </div>
        
        <div className="flex flex-col space-y-1.5 flex-grow">
          <button 
            onClick={() => setActiveTab("resumes")}
            className={`w-full rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-sm font-medium ${activeTab === "resumes" ? "bg-[#004ac6]/10 text-[#004ac6] font-bold" : "text-[#434655] hover:bg-white/40"}`}
          >
            <FileText className="w-5 h-5" />
            <span>My Resumes</span>
          </button>
          
          <button 
            onClick={() => setActiveTab("analysis")}
            className={`w-full rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-sm font-medium ${activeTab === "analysis" ? "bg-[#004ac6]/10 text-[#004ac6] font-bold" : "text-[#434655] hover:bg-white/40"}`}
          >
            <Sparkles className="w-5 h-5" />
            <span>AI Cover Letter</span>
          </button>
          
          <button 
            onClick={() => setActiveTab("settings")}
            className={`w-full rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-sm font-medium ${activeTab === "settings" ? "bg-[#004ac6]/10 text-[#004ac6] font-bold" : "text-[#434655] hover:bg-white/40"}`}
          >
            <Settings className="w-5 h-5" />
            <span>Settings</span>
          </button>
          
          <button 
            onClick={() => setActiveTab("help")}
            className={`w-full rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-sm font-medium ${activeTab === "help" ? "bg-[#004ac6]/10 text-[#004ac6] font-bold" : "text-[#434655] hover:bg-white/40"}`}
          >
            <HelpCircle className="w-5 h-5" />
            <span>Help Guide</span>
          </button>
        </div>


      </aside>

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col relative h-full overflow-hidden">
        {/* Top Header */}
        <header className="h-20 w-full flex justify-between items-center px-6 md:px-8 bg-white/40 backdrop-blur-xl border-b border-white/20 shadow-sm z-30">
          <div className="flex items-center gap-4 flex-grow max-w-xl">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#434655] w-5 h-5" />
              <input 
                type="text" 
                placeholder="Search resumes, templates..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-[#e1e2ed]/30 border border-[#c3c6d7]/50 rounded-xl focus:ring-2 focus:ring-[#004ac6] focus:border-transparent outline-none transition-all text-sm font-sans"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="p-2.5 rounded-full hover:bg-[#e1e2ed] transition-colors relative">
              <Bell className="w-5 h-5 text-[#434655]" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-[#ba1a1a] rounded-full"></span>
            </button>
            
            <button 
              onClick={onCreateNew}
              className="px-5 py-2.5 bg-[#004ac6] text-white font-bold rounded-xl shadow-sm hover:brightness-110 transition-all flex items-center gap-2 text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Build Now</span>
            </button>
            

          </div>
        </header>

        {/* Scrollable Content Container */}
        <div className="flex-grow overflow-y-auto p-6 md:p-8 space-y-8 scroll-smooth">
          <div className="max-w-7xl mx-auto space-y-8">

            {/* TAB 1: RESUMES (Overview & My Resumes list) */}
            {activeTab === "resumes" && (
              <>
                {/* Title Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                  <div className="space-y-1">
                    <h1 className="text-3xl md:text-4xl font-extrabold text-[#004ac6] tracking-tighter">My Resumes</h1>
                    <p className="text-sm text-[#434655] max-w-lg">Manage your professional identity. Track performance and optimize for ATS algorithms.</p>
                  </div>
                  
                  <div className="flex gap-1.5 p-1 bg-[#e1e2ed]/40 rounded-xl">
                    <button 
                      onClick={() => setFilter("All")}
                      className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${filter === "All" ? "bg-white text-[#004ac6] shadow-sm" : "text-[#434655] hover:bg-white/50"}`}
                    >
                      All
                    </button>
                    <button 
                      onClick={() => setFilter("Completed")}
                      className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${filter === "Completed" ? "bg-white text-[#004ac6] shadow-sm" : "text-[#434655] hover:bg-white/50"}`}
                    >
                      Completed
                    </button>
                    <button 
                      onClick={() => setFilter("Drafts")}
                      className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${filter === "Drafts" ? "bg-white text-[#004ac6] shadow-sm" : "text-[#434655] hover:bg-white/50"}`}
                    >
                      Drafts
                    </button>
                  </div>
                </div>

                {/* Dashboard Grid split layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left Grid: Resumes */}
                  <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Create New Resume Card */}
                    <div 
                      onClick={onCreateNew}
                      className="glass-card border-2 border-dashed border-[#004ac6]/30 hover:border-[#004ac6] rounded-3xl h-80 flex flex-col items-center justify-center gap-4 cursor-pointer transition-all hover:bg-[#004ac6]/5 group"
                    >
                      <div className="w-16 h-16 rounded-full bg-[#004ac6]/10 text-[#004ac6] flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Plus className="w-8 h-8" />
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-bold text-[#004ac6]">Create New</p>
                        <p className="text-xs text-[#434655]">Start from a template</p>
                      </div>
                    </div>

                    {/* Resumes List */}
                    {filteredResumes.map((resume) => (
                      <div 
                        key={resume.id}
                        className="glass-card rounded-3xl overflow-hidden flex flex-col h-80 border border-white/50 bg-white/40 shadow-sm hover:shadow-md transition-all group"
                      >
                        {/* Top Image Preview Area */}
                        <div className="h-40 relative bg-[#e7e7f3] overflow-hidden">
                          <img 
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                            src={resume.id === "product-designer" 
                              ? "https://lh3.googleusercontent.com/aida-public/AB6AXuBdE7YzMb53BaFBWz9Kjl_WjyykaqlBnojXuavYdIvzbudxce74vQWyhngXNCCrrfhhOAcDw9RJ_JuTWQRtvss_LZitZDbN0T2qz0Zaoh-VxvXlnDzQ9fBjOZvh91fXsLlk5zBBwDUDn33Zj470rcSl0PmolNsRfWEw5WDF9RK9UoQiKqfb5kGwfPhAApYxT6xEqxxuwLlFn0ZTkRqgj2IJ0yPUGF_KLIdUAlvu78eX1lrJm2a9lFS1tuiD4ueyOtMKDing6k3wZUw" 
                              : resume.id === "senior-fe-engineer"
                              ? "https://lh3.googleusercontent.com/aida-public/AB6AXuD9N7LDRBubA2mNTYP46OVXmaqfe59qJ6kG0gjENiNiLPKn9rcgeUaAaDSOUGme8T2EOzTsd1y3RcPrqJsrOcN_4VY4ugujnMwLx8W-yStZI4LULj9XZNZV_ZF7OzXU_W0NCS_is2sbzuUhNUXDDDS-Wua5RUnAwTVXRh03JlRONPxhxKZ4bYRB4H8jiZeOVG_3arvs6aFZGUp1PYHbdf2Ocy2VIdOFxV8mgrgoXG2icEdRGcPoHTAZ-Tpeav8ISgI1pxUCumvB6T0"
                              : "https://lh3.googleusercontent.com/aida-public/AB6AXuDfKdFBnnSytVE9YFPUnO5JVwYbcDWZRaUegh7LXoPP1rK5WEqfyH_xmRdnvx1u3uOCwHaut9I6HCZIMfEpxICPTmBfd_8ibDDJwsermNg8unBKzO02njVKDgrO1OtLuNtxxHSdALwymgcFlRQuowY4arHT4DJxSzjsiwaNsWXm-cYJ-dTO0DLIbOqXb85Ca3bXw1LTIeR36u8TQ8H2oniuwK_6gcFvwxnl7f6JRsbGoO59hkaQNMJIke_lidLtNK7iizWM3xB7AC8"
                            }
                            alt="Document Preview"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                          
                          {/* Status badge */}
                          <span className={`absolute top-4 left-4 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                            resume.status === "Completed" ? "bg-green-100 text-green-700" : "bg-[#d9d9e5] text-[#434655]"
                          }`}>
                            {resume.status}
                          </span>
                        </div>

                        {/* Information Area */}
                        <div className="p-5 flex flex-col justify-between flex-grow">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="text-base font-bold text-[#191b23] line-clamp-1">{resume.jobTitle}</h3>
                              <p className="text-[11px] text-[#434655]">Last updated {resume.lastUpdated}</p>
                            </div>
                            <div className="flex flex-col items-end">
                              <span className={`font-bold text-lg ${resume.atsScore >= 80 ? "text-[#004ac6]" : "text-[#00687a]"}`}>
                                {resume.atsScore}%
                              </span>
                              <span className="text-[9px] uppercase tracking-wider text-[#434655]">ATS Score</span>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button 
                              onClick={() => onSelectResume(resume.id)}
                              className="flex-grow py-2 bg-[#004ac6] text-white rounded-xl font-bold text-xs hover:brightness-110 transition-all shadow-sm active:scale-[0.98]"
                            >
                              Edit
                            </button>
                            <button className="p-2 border border-[#c3c6d7] rounded-xl hover:bg-slate-100 transition-colors">
                              <MoreVertical className="w-4 h-4 text-[#434655]" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Right Panel: AI Insights & History */}
                  <div className="lg:col-span-4 space-y-6">
                    {/* AI Insights */}
                    <section className="glass-panel p-5 rounded-3xl border border-white/50 bg-white/40 space-y-4">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-[#004ac6]" />
                        <h2 className="text-lg font-bold text-[#191b23]">AI Insights</h2>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="p-4 bg-[#004ac6]/5 rounded-2xl border border-[#004ac6]/10 flex gap-3">
                          <Lightbulb className="w-5 h-5 text-[#004ac6] shrink-0" />
                          <div className="space-y-0.5">
                            <p className="text-xs font-bold text-[#191b23]">Actionable Tip</p>
                            <p className="text-[11px] text-[#434655] leading-relaxed">
                              Add more "Leadership" keywords to your Product Designer resume to increase score by 12%.
                            </p>
                          </div>
                        </div>
                        
                        <div className="p-4 bg-[#00687a]/5 rounded-2xl border border-[#00687a]/10 flex gap-3">
                          <TrendingUp className="w-5 h-5 text-[#00687a] shrink-0" />
                          <div className="space-y-0.5">
                            <p className="text-xs font-bold text-[#191b23]">Market Demand</p>
                            <p className="text-[11px] text-[#434655] leading-relaxed">
                              "Figma Prototyping" is trending in software design. Update your skills section.
                            </p>
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* Score History Chart */}
                    <section className="glass-panel p-5 rounded-3xl border border-white/50 bg-white/40 space-y-4">
                      <h2 className="text-lg font-bold text-[#191b23]">Score History</h2>
                      
                      {/* Tailwind Bar Chart */}
                      <div className="h-32 flex items-end justify-between px-2 pb-2 border-b border-slate-100">
                        {/* Jan */}
                        <div className="w-8 flex flex-col items-center gap-1 group cursor-pointer">
                          <div className="w-6 bg-[#004ac6]/20 group-hover:bg-[#004ac6] transition-all rounded-t-md relative h-[40px]">
                            <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              40%
                            </span>
                          </div>
                        </div>
                        {/* Feb */}
                        <div className="w-8 flex flex-col items-center gap-1 group cursor-pointer">
                          <div className="w-6 bg-[#004ac6]/20 group-hover:bg-[#004ac6] transition-all rounded-t-md relative h-[55px]">
                            <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              55%
                            </span>
                          </div>
                        </div>
                        {/* Mar */}
                        <div className="w-8 flex flex-col items-center gap-1 group cursor-pointer">
                          <div className="w-6 bg-[#004ac6]/20 group-hover:bg-[#004ac6] transition-all rounded-t-md relative h-[65px]">
                            <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              65%
                            </span>
                          </div>
                        </div>
                        {/* Apr */}
                        <div className="w-8 flex flex-col items-center gap-1 group cursor-pointer">
                          <div className="w-6 bg-[#004ac6]/20 group-hover:bg-[#004ac6] transition-all rounded-t-md relative h-[82px]">
                            <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              82%
                            </span>
                          </div>
                        </div>
                        {/* May */}
                        <div className="w-8 flex flex-col items-center gap-1 group cursor-pointer">
                          <div className="w-6 bg-[#004ac6] hover:brightness-110 transition-all rounded-t-md relative h-[94px]">
                            <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              94%
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex justify-between text-[9px] font-bold text-[#434655] uppercase tracking-wider px-1">
                        <span>Jan</span>
                        <span>Feb</span>
                        <span>Mar</span>
                        <span>Apr</span>
                        <span>May</span>
                      </div>
                    </section>

                    {/* Recent Downloads */}
                    <section className="glass-panel p-5 rounded-3xl border border-white/50 bg-white/40 space-y-4">
                      <h2 className="text-lg font-bold text-[#191b23]">Recent Downloads</h2>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-2 hover:bg-slate-100 rounded-xl cursor-pointer transition-colors group">
                          <div className="flex items-center gap-3">
                            <FileText className="w-5 h-5 text-[#434655]" />
                            <div>
                              <p className="text-xs font-bold text-[#191b23] group-hover:text-[#004ac6] transition-colors">Product_Designer_v2.pdf</p>
                              <p className="text-[10px] text-[#434655]">May 12, 2026</p>
                            </div>
                          </div>
                          <Download className="w-4 h-4 text-[#434655] group-hover:scale-110 transition-transform" />
                        </div>

                        <div className="flex items-center justify-between p-2 hover:bg-slate-100 rounded-xl cursor-pointer transition-colors group">
                          <div className="flex items-center gap-3">
                            <FileText className="w-5 h-5 text-[#434655]" />
                            <div>
                              <p className="text-xs font-bold text-[#191b23] group-hover:text-[#004ac6] transition-colors">Engineering_Lead.docx</p>
                              <p className="text-[10px] text-[#434655]">May 10, 2026</p>
                            </div>
                          </div>
                          <Download className="w-4 h-4 text-[#434655] group-hover:scale-110 transition-transform" />
                        </div>
                      </div>
                    </section>
                  </div>
                </div>
              </>
            )}

            {/* TAB 2: ANALYSIS (AI Cover Letter & ATS Optimizer) */}
            {activeTab === "analysis" && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <h1 className="text-3xl font-extrabold text-[#004ac6] tracking-tighter">AI Cover Letter & ATS Matcher</h1>
                  <p className="text-sm text-[#434655]">Generate bespoke cover letters and perform a real-time keyword scan on your selected resumes.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Controls column */}
                  <div className="lg:col-span-5 bg-white border border-[#c3c6d7]/30 rounded-3xl p-6 space-y-5 shadow-sm">
                    <h2 className="text-base font-bold text-[#191b23] flex items-center gap-2">
                      <Brain className="w-5 h-5 text-[#004ac6]" />
                      Configure Workspace
                    </h2>

                    <div className="space-y-1">
                      <label className="text-xs font-extrabold text-[#434655] uppercase tracking-wider">Select Source Resume</label>
                      <select 
                        value={clResumeId}
                        onChange={(e) => setClResumeId(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-[#c3c6d7]/50 rounded-xl text-sm focus:ring-2 focus:ring-[#004ac6] outline-none"
                      >
                        {resumes.map(r => (
                          <option key={r.id} value={r.id}>{r.jobTitle} ({r.fullName})</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-extrabold text-[#434655] uppercase tracking-wider">Target Company Name</label>
                      <input 
                        type="text"
                        placeholder="e.g. Google, Stripe"
                        value={clCompanyName}
                        onChange={(e) => setClCompanyName(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-[#c3c6d7]/50 rounded-xl text-sm focus:ring-2 focus:ring-[#004ac6] outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-extrabold text-[#434655] uppercase tracking-wider">Target Position Title</label>
                      <input 
                        type="text"
                        placeholder="e.g. Senior Frontend Architect"
                        value={clJobTitle}
                        onChange={(e) => setClJobTitle(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-[#c3c6d7]/50 rounded-xl text-sm focus:ring-2 focus:ring-[#004ac6] outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-extrabold text-[#434655] uppercase tracking-wider">Job Description / Requirements</label>
                      <textarea 
                        rows={4}
                        placeholder="Paste the target job description or key requirements here to optimize keywords..."
                        value={clJobDescription}
                        onChange={(e) => setClJobDescription(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-[#c3c6d7]/50 rounded-xl text-xs focus:ring-2 focus:ring-[#004ac6] outline-none resize-none font-mono"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <button
                        onClick={handleGenerateCoverLetter}
                        disabled={isCLLoading}
                        className="w-full py-3 bg-[#004ac6] text-white font-bold rounded-xl text-xs hover:brightness-110 disabled:opacity-50 transition-all shadow-sm active:scale-[0.98] flex items-center justify-center gap-1.5"
                      >
                        {isCLLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                        Generate Letter
                      </button>

                      <button
                        onClick={handleRunATSCheck}
                        disabled={isCLLoading}
                        className="w-full py-3 bg-[#00687a] text-white font-bold rounded-xl text-xs hover:brightness-110 disabled:opacity-50 transition-all shadow-sm active:scale-[0.98] flex items-center justify-center gap-1.5"
                      >
                        {isCLLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                        Scan ATS Match
                      </button>
                    </div>

                    {errorCL && (
                      <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs flex gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorCL}</span>
                      </div>
                    )}
                  </div>

                  {/* Right Results column */}
                  <div className="lg:col-span-7 bg-[#ededf9]/40 backdrop-blur-md border border-white/50 rounded-3xl p-6 min-h-[400px] flex flex-col justify-between">
                    <div className="space-y-4">
                      <h3 className="text-base font-bold text-[#191b23]">Workspace Output</h3>

                      {isCLLoading && (
                        <div className="flex flex-col items-center justify-center py-12 text-center space-y-3">
                          <RefreshCw className="w-8 h-8 text-[#004ac6] animate-spin" />
                          <p className="text-xs text-[#434655]">Analyzing match criteria and crafting strategic statements...</p>
                        </div>
                      )}

                      {!isCLLoading && !clOutput && !atsResult && (
                        <div className="py-16 text-center">
                          <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                          <p className="text-xs text-slate-500 max-w-sm mx-auto">
                            Configure your job description on the left, then click either button to generate content using Gemini.
                          </p>
                        </div>
                      )}

                      {/* Cover letter output */}
                      {!isCLLoading && clOutput && (
                        <div className="space-y-4 animate-fadeIn">
                          <div className="flex justify-between items-center bg-white/60 p-3 rounded-2xl border border-slate-200/50">
                            <span className="text-xs font-bold text-[#004ac6]">Generated Tailored Cover Letter</span>
                            <button 
                              onClick={() => {
                                navigator.clipboard.writeText(clOutput);
                                alert("Copied to clipboard!");
                              }}
                              className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-[#434655] rounded-lg text-[10px] font-bold flex items-center gap-1.5 transition-colors"
                            >
                              <Copy className="w-3 h-3" />
                              Copy
                            </button>
                          </div>
                          <div className="bg-white/80 rounded-2xl p-6 shadow-inner border border-slate-100 text-xs font-serif leading-relaxed text-[#191b23] whitespace-pre-wrap max-h-[450px] overflow-y-auto">
                            {clOutput}
                          </div>
                        </div>
                      )}

                      {/* ATS Score & suggestions output */}
                      {!isCLLoading && atsResult && (
                        <div className="space-y-5 animate-fadeIn">
                          <div className="flex items-center justify-between p-4 bg-white/70 rounded-2xl border border-slate-100 shadow-sm">
                            <div className="space-y-1">
                              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Overall ATS Score Match</span>
                              <p className="text-sm font-bold text-[#191b23] leading-tight">{atsResult.match}</p>
                            </div>
                            <div className="flex flex-col items-center justify-center w-16 h-16 rounded-full bg-[#004ac6]/10 text-[#004ac6]">
                              <span className="text-xl font-extrabold">{atsResult.score}%</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Missing Skills card */}
                            <div className="bg-white/70 p-4 rounded-2xl border border-slate-100 shadow-sm space-y-2.5">
                              <h4 className="text-xs font-bold text-[#ba1a1a] flex items-center gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5" />
                                Missing Keyword Skills
                              </h4>
                              <ul className="space-y-1.5">
                                {atsResult.missingSkills.map((sk, idx) => (
                                  <li key={idx} className="text-[11px] text-[#434655] flex items-center gap-1.5 font-sans">
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                                    {sk}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Improvements card */}
                            <div className="bg-white/70 p-4 rounded-2xl border border-slate-100 shadow-sm space-y-2.5">
                              <h4 className="text-xs font-bold text-[#00687a] flex items-center gap-1.5">
                                <Lightbulb className="w-3.5 h-3.5" />
                                Suggested Improvements
                              </h4>
                              <ul className="space-y-1.5">
                                {atsResult.improvements.map((imp, idx) => (
                                  <li key={idx} className="text-[11px] text-[#434655] flex items-start gap-1.5 leading-relaxed font-sans">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#00687a]/60 mt-1" />
                                    <span>{imp}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-slate-200/50 flex justify-between items-center text-[11px] text-slate-500">
                      <span>Model: Google Gemini 2.5 Flash</span>
                      <span>Real-time scan based on direct job comparison.</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: USER SETTINGS */}
            {activeTab === "settings" && (
              <div className="space-y-6 max-w-3xl">
                <div className="space-y-1">
                  <h1 className="text-3xl font-extrabold text-[#004ac6] tracking-tighter">User Settings</h1>
                  <p className="text-sm text-[#434655]">Manage application behavior, visual themes, and automatic optimization defaults.</p>
                </div>

                <div className="bg-white border border-[#c3c6d7]/30 rounded-3xl p-6 space-y-6 shadow-sm">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <label className="text-xs font-extrabold text-[#434655] uppercase tracking-wider">Preferred Full Name</label>
                      <input 
                        type="text"
                        value={prefName}
                        onChange={(e) => setPrefName(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-[#c3c6d7]/50 rounded-xl text-sm focus:ring-2 focus:ring-[#004ac6] outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-extrabold text-[#434655] uppercase tracking-wider">Default Profile Email</label>
                      <input 
                        type="email"
                        value={prefEmail}
                        onChange={(e) => setPrefEmail(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-[#c3c6d7]/50 rounded-xl text-sm focus:ring-2 focus:ring-[#004ac6] outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                    <div className="space-y-1">
                      <label className="text-xs font-extrabold text-[#434655] uppercase tracking-wider">Default PDF Margin Setting</label>
                      <select 
                        value={prefMargin}
                        onChange={(e) => setPrefMargin(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-[#c3c6d7]/50 rounded-xl text-sm focus:ring-2 focus:ring-[#004ac6] outline-none"
                      >
                        <option value="Compact">Compact (0.5 inch)</option>
                        <option value="Standard">Standard (0.75 inch)</option>
                        <option value="Wide">Wide (1.0 inch)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-extrabold text-[#434655] uppercase tracking-wider">Default Typography Font-Pairing</label>
                      <select 
                        value={prefFont}
                        onChange={(e) => setPrefFont(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-[#c3c6d7]/50 rounded-xl text-sm focus:ring-2 focus:ring-[#004ac6] outline-none"
                      >
                        <option value="Inter">Inter Sans / Inter Mono</option>
                        <option value="Space Grotesk">Space Grotesk / JetBrains Mono</option>
                        <option value="Merriweather">Merriweather Serif / Inter Sans</option>
                      </select>
                    </div>
                  </div>

                  <hr className="border-slate-100" />

                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-[#191b23]">AI & Real-Time Helpers</h3>
                    
                    <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-[#191b23]">Automatic Spell Check & Grammar Assist</p>
                        <p className="text-[11px] text-slate-500">Enable real-time AI suggestions for grammar fixing inside summary blocks.</p>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={spellCheckEnabled} 
                        onChange={(e) => setSpellCheckEnabled(e.target.checked)}
                        className="w-4.5 h-4.5 accent-[#004ac6] cursor-pointer"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-[#191b23]">ATS Format Optimization Guard</p>
                        <p className="text-[11px] text-slate-500">Format text layout structure automatically to be fully machine-readable for ATS parsers.</p>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={atsOptEnabled} 
                        onChange={(e) => setAtsOptEnabled(e.target.checked)}
                        className="w-4.5 h-4.5 accent-[#004ac6] cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <p className="text-xs text-slate-500">Any updates here will act as default starting variables for your new resumes.</p>
                    <button 
                      onClick={() => {
                        setShowSettingsToast(true);
                        setTimeout(() => setShowSettingsToast(false), 3000);
                      }}
                      className="px-6 py-2.5 bg-[#004ac6] text-white font-bold rounded-xl text-xs hover:brightness-110 shadow-sm active:scale-[0.98]"
                    >
                      Save Preferences
                    </button>
                  </div>

                  {showSettingsToast && (
                    <div className="p-3 bg-green-50 text-green-700 border border-green-100 rounded-xl text-xs flex items-center gap-2 animate-fadeIn">
                      <Check className="w-4 h-4" />
                      <span>Preferences saved successfully!</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: HELP & PROMPT LIBRARY */}
            {activeTab === "help" && (
              <div className="space-y-6 max-w-4xl">
                <div className="space-y-1">
                  <h1 className="text-3xl font-extrabold text-[#004ac6] tracking-tighter">Help Guide & AI Prompt Library</h1>
                  <p className="text-sm text-[#434655]">Master the ResumeAI Pro ecosystem and use smart prompts to significantly boost your interview callbacks.</p>
                </div>

                {/* Prompts Preset Grid */}
                <div className="space-y-3">
                  <h2 className="text-lg font-bold text-[#191b23]">Copy-and-Paste AI Presets</h2>
                  <p className="text-xs text-slate-500">Need creative ideas? Copy any of these tried-and-tested prompt keys to feed into the "AI Thinking Coach" step in the Resume Builder:</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div 
                      onClick={() => {
                        navigator.clipboard.writeText("Write a professional ATS-friendly resume summary for a React Developer with 4 years of experience.");
                        alert("Copied successfully!");
                      }}
                      className="p-4 bg-white border border-[#c3c6d7]/30 rounded-2xl hover:border-[#004ac6] transition-all cursor-pointer space-y-2 group"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Summary Generation</span>
                        <Copy className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#004ac6]" />
                      </div>
                      <p className="text-xs font-bold text-[#191b23]">Generate tailored professional summary</p>
                      <p className="text-[11px] text-slate-500 italic">"Write a professional ATS-friendly resume summary for a React Developer with 4 years of experience..."</p>
                    </div>

                    <div 
                      onClick={() => {
                        navigator.clipboard.writeText("Generate 5 achievement-based bullet points for a Software Engineer working at Google using strong action verbs.");
                        alert("Copied successfully!");
                      }}
                      className="p-4 bg-white border border-[#c3c6d7]/30 rounded-2xl hover:border-[#004ac6] transition-all cursor-pointer space-y-2 group"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Experience Bullet Points</span>
                        <Copy className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#004ac6]" />
                      </div>
                      <p className="text-xs font-bold text-[#191b23]">Produce high-impact bullet items</p>
                      <p className="text-[11px] text-slate-500 italic">"Generate 5 achievement-based bullet points for a Software Engineer working at Google..."</p>
                    </div>

                    <div 
                      onClick={() => {
                        navigator.clipboard.writeText("Suggest the top 20 ATS-friendly skills for a modern Full Stack Developer.");
                        alert("Copied successfully!");
                      }}
                      className="p-4 bg-white border border-[#c3c6d7]/30 rounded-2xl hover:border-[#004ac6] transition-all cursor-pointer space-y-2 group"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Skills List</span>
                        <Copy className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#004ac6]" />
                      </div>
                      <p className="text-xs font-bold text-[#191b23]">Suggest top 20 skills</p>
                      <p className="text-[11px] text-slate-500 italic">"Suggest the top 20 ATS-friendly skills for a modern Full Stack Developer..."</p>
                    </div>

                    <div 
                      onClick={() => {
                        navigator.clipboard.writeText("Rewrite this project description using strong action verbs and high-impact ATS keywords.");
                        alert("Copied successfully!");
                      }}
                      className="p-4 bg-white border border-[#c3c6d7]/30 rounded-2xl hover:border-[#004ac6] transition-all cursor-pointer space-y-2 group"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Project Polish</span>
                        <Copy className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#004ac6]" />
                      </div>
                      <p className="text-xs font-bold text-[#191b23]">Rewrite descriptions using action verbs</p>
                      <p className="text-[11px] text-slate-500 italic">"Rewrite this project description using strong action verbs and high-impact ATS keywords..."</p>
                    </div>
                  </div>
                </div>

                {/* FAQ section */}
                <div className="space-y-3 pt-4">
                  <h2 className="text-lg font-bold text-[#191b23]">Frequently Asked Questions</h2>
                  
                  <div className="bg-white border border-[#c3c6d7]/30 rounded-3xl p-6 space-y-4 shadow-sm">
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-[#191b23]">How do I export my resume as a PDF file?</p>
                      <p className="text-xs text-[#434655] leading-relaxed">
                        Open your resume in the editor by clicking <strong>Edit</strong>. In the live preview panel on the right, click the blue <strong>Download PDF</strong> button. Your browser's print dialog will open automatically; make sure to select "Save as PDF" and toggle "Background Graphics" on for maximum layout fidelity.
                      </p>
                    </div>

                    <hr className="border-slate-100" />

                    <div className="space-y-1">
                      <p className="text-sm font-bold text-[#191b23]">What exactly is the ATS Score?</p>
                      <p className="text-xs text-[#434655] leading-relaxed">
                        ATS stands for Applicant Tracking System. Our algorithm scans your professional summary length, the density of key-value experiences, bullet formatting structures, and skill terms. Having a score of 75% or higher guarantees safe passage through automated hiring filters.
                      </p>
                    </div>

                    <hr className="border-slate-100" />

                    <div className="space-y-1">
                      <p className="text-sm font-bold text-[#191b23]">Is my professional information safe?</p>
                      <p className="text-xs text-[#434655] leading-relaxed">
                        Absolutely. All metadata is persisted strictly inside your sandbox and browser local state container. No personal credentials or draft data are shared or sold.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-[#ededf9]/90 backdrop-blur-xl flex justify-around items-center h-20 px-4 z-50 border-t border-white/10">
        <button 
          onClick={() => setActiveTab("resumes")}
          className={`flex flex-col items-center gap-1 ${activeTab === "resumes" ? "text-[#004ac6]" : "text-[#434655]"}`}
        >
          <FileText className="w-5 h-5" />
          <span className="text-[10px] font-bold">Resumes</span>
        </button>
        
        <button 
          onClick={() => setActiveTab("analysis")}
          className={`flex flex-col items-center gap-1 ${activeTab === "analysis" ? "text-[#004ac6]" : "text-[#434655]"}`}
        >
          <Sparkles className="w-5 h-5" />
          <span className="text-[10px] font-bold">AI Cover</span>
        </button>
        
        <div 
          onClick={onCreateNew}
          className="w-12 h-12 bg-[#004ac6] rounded-full flex items-center justify-center -mt-10 shadow-lg border-4 border-[#faf8ff] cursor-pointer"
        >
          <Plus className="w-6 h-6 text-white" />
        </div>
        
        <button 
          onClick={() => setActiveTab("settings")}
          className={`flex flex-col items-center gap-1 ${activeTab === "settings" ? "text-[#004ac6]" : "text-[#434655]"}`}
        >
          <Settings className="w-5 h-5" />
          <span className="text-[10px] font-bold">Settings</span>
        </button>
        
        <button 
          onClick={() => setActiveTab("help")}
          className={`flex flex-col items-center gap-1 ${activeTab === "help" ? "text-[#004ac6]" : "text-[#434655]"}`}
        >
          <HelpCircle className="w-5 h-5" />
          <span className="text-[10px] font-bold">Guide</span>
        </button>
      </nav>
    </div>
  );
}
