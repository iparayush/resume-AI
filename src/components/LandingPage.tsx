import React, { useState } from "react";
import { Sparkles, CheckCircle2, Layers, Users, Search, Play, Star, ChevronRight, FileDown, Check, X, Layout } from "lucide-react";
import { motion } from "motion/react";

interface LandingPageProps {
  onStart: (templateId?: string) => void;
  onViewTemplates: () => void;
}

export default function LandingPage({ onStart, onViewTemplates }: LandingPageProps) {
  const [showTemplateModal, setShowTemplateModal] = useState(false);

  const templates = [
    {
      id: "classic",
      name: "Classic Executive",
      description: "Traditional centered layout with elegant serif typography. Best for formal industries like finance, law, or academic roles.",
      badge: "Professional",
      color: "from-slate-700 to-slate-900",
      font: "font-serif",
      previewText: "Alex Miller\nSenior Executive\n\n• Over 10 years experience\n• Managed 50+ staff members\n• Increased revenue by 25%"
    },
    {
      id: "modern",
      name: "Modern Tech",
      description: "Crisp sans-serif layout with vivid blue highlights and clean structural divider accents. Perfect for software engineers, startups, and product design.",
      badge: "Popular",
      color: "from-[#004ac6] to-sky-500",
      font: "font-sans",
      previewText: "ALEX MILLER\nSOFTWARE ARCHITECT\n\n▶ Senior level architect\n▶ Tech lead for core system\n▶ Reduced latency by 40%"
    },
    {
      id: "minimal",
      name: "Minimal Clean",
      description: "Ultra sleek, highly readable, space-efficient style with subtle timeline grids. Excellent for researchers, doctors, and academic graduates.",
      badge: "Sleek",
      color: "from-gray-500 to-zinc-700",
      font: "font-sans",
      previewText: "Alex Miller\nProduct UX Researcher\n\n- Empathy maps & testing\n- Optimized conversion by 12%\n- User interviews (100+)"
    },
    {
      id: "editorial",
      name: "Editorial Serif",
      description: "Luxury layout with high-contrast italic headers and prominent left border rails. Fits creatives, writers, designers, and marketing professionals.",
      badge: "Creative",
      color: "from-amber-700 to-amber-950",
      font: "font-serif",
      previewText: "Alex Miller\nEditorial & Brand Designer\n\n* Visual branding systems\n* Art directed 15+ magazines\n* 15% brand awareness uplift"
    }
  ];
  return (
    <div className="min-h-screen bg-[#faf8ff] text-[#191b23] relative overflow-hidden">
      {/* Dynamic Background Blurs */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary/5 rounded-full filter blur-[100px] pointer-events-none -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-secondary/5 rounded-full filter blur-[100px] pointer-events-none translate-x-1/2 translate-y-1/2" />

      {/* Top Navigation Bar */}
      <nav className="fixed top-0 w-full z-50 flex justify-between items-center px-6 md:px-12 py-4 bg-[#faf8ff]/40 backdrop-blur-xl border-b border-white/20 shadow-sm max-w-7xl left-1/2 -translate-x-1/2">
        <div className="flex items-center gap-2">
          <span className="font-sans text-2xl md:text-3xl font-extrabold tracking-tighter text-[#004ac6]">
            ResumeAI Pro
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#434655]">
          <button onClick={() => onStart()} className="hover:text-[#004ac6] transition-colors">Dashboard</button>
          <button onClick={() => setShowTemplateModal(true)} className="hover:text-[#004ac6] transition-colors">Templates</button>
          <a href="#pricing" className="hover:text-[#004ac6] transition-colors">Pricing</a>
          <a href="#support" className="hover:text-[#004ac6] transition-colors">Support</a>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowTemplateModal(true)}
            className="bg-[#004ac6] text-white px-5 py-2 rounded-full text-sm font-semibold hover:scale-[1.02] transition-all shadow-sm active:scale-[0.98]"
          >
            Build Now
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="pt-32 pb-20">
        <section className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col lg:flex-row items-center gap-12 lg:gap-8 min-h-[calc(100vh-128px)]">
          <div className="flex-1 text-center lg:text-left space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#004ac6]/10 text-[#004ac6] text-xs font-semibold tracking-wider uppercase"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Next Generation AI Engine</span>
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#191b23] leading-tight"
            >
              Build an <span className="text-[#004ac6] bg-clip-text">ATS-Friendly</span> Resume in 5 Minutes using AI
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg md:text-xl text-[#434655] max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal"
            >
              Our advanced neural networks analyze top-performing resumes to help you craft a professional narrative that captures recruiters' attention and beats the bots.
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
            >
              <button 
                onClick={() => setShowTemplateModal(true)}
                className="bg-[#004ac6] text-white px-8 py-4 rounded-xl font-bold text-base shadow-lg hover:shadow-[#004ac6]/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                Start Free
              </button>
              <button 
                onClick={() => setShowTemplateModal(true)}
                className="bg-white hover:bg-slate-50 border border-[#c3c6d7] text-[#004ac6] px-8 py-4 rounded-xl font-bold text-base transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                View Templates
              </button>
            </motion.div>
          </div>

          {/* Hero Image Block */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex-1 w-full max-w-xl relative"
          >
            <div className="glass-panel p-4 rounded-3xl border border-white/40 shadow-xl overflow-hidden relative">
              <img 
                referrerPolicy="no-referrer"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBCh6W9Y8O9MXZpH2ymzn1UZsxoTT8pd1WOnpJ4U1xxW4KTZuBD1EyffK59m0b5ziSPmQU_f8q-52bRk3ZClx1kuME4RwXZjiuIVrLFwnHzvvnYRhjzN6FNdGCiSmmtnrP4pdYbQ3Hcm0sx1N7LKPZ1UoJSLIDql66WU13qXylv1RB39jrXoCdHVKyTtKnlgu2fQIAcrEljuSL4KjwPg7AN_Wo20mZdZe7EOno1GVZ1C4XfaGLl51-ZMYRQQBH1yNRC74vrOe-oAmI" 
                alt="Resume editor preview"
                className="w-full h-auto rounded-2xl shadow-md border border-white/50"
              />
              <div className="absolute top-6 right-6 bg-[#57dffe] text-[#001f26] px-4 py-1.5 rounded-full font-bold text-xs flex items-center gap-1.5 shadow-lg animate-bounce">
                <Sparkles className="w-3.5 h-3.5 fill-current" />
                <span>AI Optimized</span>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Stats Section */}
        <section className="py-12 bg-[#ededf9]/40 border-y border-[#c3c6d7]/30 my-12">
          <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="space-y-1">
              <p className="text-4xl md:text-5xl font-extrabold text-[#004ac6]">100K+</p>
              <p className="text-xs uppercase font-bold text-[#434655] tracking-widest">Resumes Created</p>
            </div>
            <div className="space-y-1">
              <p className="text-4xl md:text-5xl font-extrabold text-[#00687a]">98%</p>
              <p className="text-xs uppercase font-bold text-[#434655] tracking-widest">ATS Score Rate</p>
            </div>
            <div className="space-y-1">
              <p className="text-4xl md:text-5xl font-extrabold text-[#bc4800]">50+</p>
              <p className="text-xs uppercase font-bold text-[#434655] tracking-widest">Premium Templates</p>
            </div>
          </div>
        </section>

        {/* Bento Features Section */}
        <section className="py-20 max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16 space-y-2">
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#191b23] tracking-tight">Next-Gen Resume Intelligence</h2>
            <p className="text-[#434655]">Everything you need to land your dream role.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-auto md:h-[600px]">
            {/* Intelligent Resume Writer */}
            <div 
              onClick={onStart}
              className="md:col-span-8 glass-panel p-8 rounded-3xl flex flex-col justify-end group cursor-pointer relative overflow-hidden transition-all duration-300 border border-white/50 hover:border-[#004ac6]/30 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="absolute top-8 right-8 opacity-10 group-hover:opacity-100 transition-opacity duration-300">
                <Sparkles className="w-24 h-24 text-[#004ac6]" />
              </div>
              <div className="relative z-10 space-y-3">
                <span className="bg-[#004ac6]/10 text-[#004ac6] px-3 py-1 rounded-full text-xs font-semibold">AI WRITER</span>
                <h3 className="text-2xl font-bold text-[#191b23]">Intelligent Resume Writer</h3>
                <p className="text-[#434655] max-w-md">Our AI crafts high-impact bullet points tailored to your specific industry and target job description.</p>
              </div>
            </div>

            {/* ATS Checker */}
            <div 
              onClick={onStart}
              className="md:col-span-4 bg-[#57dffe]/10 glass-panel p-8 rounded-3xl flex flex-col justify-between group cursor-pointer transition-all duration-300 border border-white/50 hover:border-[#00687a]/30 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="bg-[#57dffe]/20 text-[#006172] w-12 h-12 rounded-2xl flex items-center justify-center">
                <Search className="w-6 h-6" />
              </div>
              <div className="space-y-2 mt-8">
                <h3 className="text-xl font-bold text-[#191b23]">ATS Checker</h3>
                <p className="text-sm text-[#434655]">Real-time analysis to ensure your resume passes through Applicant Tracking Systems effortlessly.</p>
              </div>
            </div>

            {/* Multi-step Builder */}
            <div 
              onClick={onStart}
              className="md:col-span-4 glass-panel p-8 rounded-3xl flex flex-col justify-between group cursor-pointer transition-all duration-300 border border-white/50 hover:border-black/10 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="bg-[#ffdbcd]/50 text-[#7d2d00] w-12 h-12 rounded-2xl flex items-center justify-center">
                <Layers className="w-6 h-6" />
              </div>
              <div className="space-y-2 mt-8">
                <h3 className="text-xl font-bold text-[#191b23]">Multi-step Builder</h3>
                <p className="text-sm text-[#434655]">A guided experience that takes the stress out of formatting and structure.</p>
              </div>
            </div>

            {/* Real-time Collaboration */}
            <div 
              onClick={onStart}
              className="md:col-span-8 glass-panel p-8 rounded-3xl bg-gradient-to-br from-[#004ac6]/5 to-[#00687a]/5 flex items-center justify-between group cursor-pointer transition-all duration-300 border border-white/50 hover:border-black/10 hover:-translate-y-1 hover:shadow-lg overflow-hidden"
            >
              <div className="max-w-xs space-y-2">
                <div className="bg-white text-slate-700 w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[#191b23] pt-4">Real-time Collaboration</h3>
                <p className="text-sm text-[#434655]">Share your resume with mentors and get instant feedback with glassmorphic review tools.</p>
              </div>
              <div className="hidden sm:block w-48 h-48 relative">
                <img 
                  referrerPolicy="no-referrer"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDmVU8NkSqNaRHmNem95qI1lYd6uOHLmztHKpE9gb8CsOBkQMd6ZG_AC_9LBWuUbrLlED9P4YB8aHEIH9poL8TsbtWxKxUilvfp10e_qfDKHWYuU_HObLRXKrkOokVlp72A8ZnRk719_kw_qRKjyao8IS9oh34tnRWAOyiUsGxUvq5fVy8txAQMvEJrh78EUMH36rOimmOsZQQP9soxQb57jYbLZbaugmPb6l2Zg_BJNMbfcDWvXbL6Yo4TGbTsrnjNmFISnWfdyXU" 
                  alt="Avatar representation"
                  className="rounded-2xl shadow-xl transform rotate-12 group-hover:rotate-0 transition-transform duration-500 w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Social Proof */}
        <section className="py-20 bg-[#ededf9]/40 overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 md:px-12">
            <p className="text-center font-bold text-xs uppercase text-[#434655] tracking-widest mb-10">Our graduates work at world-class companies</p>
            <div className="flex flex-wrap justify-center items-center gap-12 grayscale opacity-60 font-sans font-extrabold text-2xl md:text-3xl text-slate-800">
              <div className="tracking-tight">TECHGIANT</div>
              <div className="italic tracking-tight">GlobalSystems</div>
              <div className="underline decoration-[#004ac6]">NEXUS</div>
              <div className="tracking-tight">FutureFlow</div>
              <div className="opacity-50">STellar.AI</div>
            </div>

            <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Testimonial 1 */}
              <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-[#004ac6] bg-white/60">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#FFD700] text-[#FFD700]" />
                  ))}
                </div>
                <p className="text-[#191b23] text-sm mb-6 font-normal italic">
                  "The AI bullet point generator is a game changer. I landed three interviews in one week after refreshing my resume."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#004ac6]/10 text-[#004ac6] flex items-center justify-center font-bold text-sm">JD</div>
                  <div>
                    <p className="font-semibold text-sm text-[#191b23]">Jane Doe</p>
                    <p className="text-[11px] text-[#434655]">Product Manager @ TechGiant</p>
                  </div>
                </div>
              </div>

              {/* Testimonial 2 */}
              <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-[#00687a] bg-white/60">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#FFD700] text-[#FFD700]" />
                  ))}
                </div>
                <p className="text-[#191b23] text-sm mb-6 font-normal italic">
                  "Finally a resume builder that doesn't look like it's from 1995. The glassmorphism templates are stunning and professional."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#00687a]/10 text-[#00687a] flex items-center justify-center font-bold text-sm">MC</div>
                  <div>
                    <p className="font-semibold text-sm text-[#191b23]">Marcus Chen</p>
                    <p className="text-[11px] text-[#434655]">Senior Developer @ FutureFlow</p>
                  </div>
                </div>
              </div>

              {/* Testimonial 3 */}
              <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-[#bc4800] bg-white/60">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#FFD700] text-[#FFD700]" />
                  ))}
                </div>
                <p className="text-[#191b23] text-sm mb-6 font-normal italic">
                  "I was skeptical about AI, but the ATS score feedback was incredibly accurate. It caught things I never would have seen."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#bc4800]/10 text-[#bc4800] flex items-center justify-center font-bold text-sm">AL</div>
                  <div>
                    <p className="font-semibold text-sm text-[#191b23]">Aria Lopez</p>
                    <p className="text-[11px] text-[#434655]">Marketing Director @ NEXUS</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-20 max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16 space-y-2">
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#191b23] tracking-tight">Simple, Transparent Pricing</h2>
            <p className="text-[#434655]">Invest in your career growth today.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto items-stretch">
            {/* Free Tier */}
            <div className="glass-panel p-8 rounded-3xl flex flex-col justify-between border border-white/50 bg-white/40">
              <div className="space-y-4">
                <h4 className="text-xl font-bold text-[#191b23]">Free</h4>
                <p className="text-sm text-[#434655]">Perfect for a quick start.</p>
                <div className="pt-4 pb-2">
                  <span className="text-4xl font-extrabold text-[#191b23]">$0</span>
                  <span className="text-sm text-[#434655]"> /lifetime</span>
                </div>
                <ul className="space-y-3 pt-4">
                  <li className="flex items-center gap-2 text-sm text-[#434655]">
                    <CheckCircle2 className="w-4 h-4 text-[#00687a] shrink-0" />
                    <span>1 Basic Resume</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm text-[#434655]">
                    <CheckCircle2 className="w-4 h-4 text-[#00687a] shrink-0" />
                    <span>AI Optimization (3 calls)</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm text-[#434655]">
                    <CheckCircle2 className="w-4 h-4 text-[#00687a] shrink-0" />
                    <span>PDF Export</span>
                  </li>
                </ul>
              </div>
              <button 
                onClick={onStart}
                className="w-full py-3 mt-8 rounded-xl border border-[#c3c6d7] text-slate-800 font-bold hover:bg-black/5 transition-all text-sm"
              >
                Choose Free
              </button>
            </div>

            {/* Pro Tier */}
            <div className="glass-panel p-8 rounded-3xl flex flex-col justify-between relative border-[#004ac6] scale-105 shadow-xl ring-4 ring-[#004ac6]/10 bg-white">
              <div className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 bg-[#004ac6] text-white px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                Most Popular
              </div>
              <div className="space-y-4">
                <h4 className="text-xl font-bold text-[#191b23]">Pro</h4>
                <p className="text-sm text-[#434655]">Everything you need for success.</p>
                <div className="pt-4 pb-2">
                  <span className="text-4xl font-extrabold text-[#191b23]">$19</span>
                  <span className="text-sm text-[#434655]"> /month</span>
                </div>
                <ul className="space-y-3 pt-4">
                  <li className="flex items-center gap-2 text-sm text-[#191b23] font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-[#004ac6] shrink-0" />
                    <span>Unlimited Resumes</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm text-[#434655]">
                    <CheckCircle2 className="w-4 h-4 text-[#004ac6] shrink-0" />
                    <span>Unlimited AI Rewrites</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm text-[#434655]">
                    <CheckCircle2 className="w-4 h-4 text-[#004ac6] shrink-0" />
                    <span>Priority ATS Analysis</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm text-[#434655]">
                    <CheckCircle2 className="w-4 h-4 text-[#004ac6] shrink-0" />
                    <span>Custom Cover Letters</span>
                  </li>
                </ul>
              </div>
              <button 
                onClick={onStart}
                className="w-full py-3 mt-8 rounded-xl bg-[#004ac6] text-white font-bold hover:shadow-lg hover:shadow-[#004ac6]/30 transition-all text-sm"
              >
                Go Pro
              </button>
            </div>

            {/* Enterprise Tier */}
            <div className="glass-panel p-8 rounded-3xl flex flex-col justify-between border border-white/50 bg-white/40">
              <div className="space-y-4">
                <h4 className="text-xl font-bold text-[#191b23]">Enterprise</h4>
                <p className="text-sm text-[#434655]">For universities & organizations.</p>
                <div className="pt-4 pb-2">
                  <span className="text-4xl font-extrabold text-[#191b23]">Custom</span>
                </div>
                <ul className="space-y-3 pt-4">
                  <li className="flex items-center gap-2 text-sm text-[#434655]">
                    <CheckCircle2 className="w-4 h-4 text-[#943700] shrink-0" />
                    <span>Multi-user Management</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm text-[#434655]">
                    <CheckCircle2 className="w-4 h-4 text-[#943700] shrink-0" />
                    <span>Dedicated Success Manager</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm text-[#434655]">
                    <CheckCircle2 className="w-4 h-4 text-[#943700] shrink-0" />
                    <span>SSO & API Access</span>
                  </li>
                </ul>
              </div>
              <button 
                onClick={onStart}
                className="w-full py-3 mt-8 rounded-xl border border-[#c3c6d7] text-slate-800 font-bold hover:bg-black/5 transition-all text-sm"
              >
                Contact Sales
              </button>
            </div>
          </div>
        </section>

        {/* Call to Action (CTA) */}
        <section className="py-12 max-w-7xl mx-auto px-6 md:px-12">
          <div className="bg-[#004ac6] rounded-[40px] py-16 px-6 md:px-12 text-center relative overflow-hidden shadow-xl">
            <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent pointer-events-none" />
            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white">Ready to Get Hired?</h2>
              <p className="text-white/80 text-base md:text-lg max-w-xl mx-auto font-normal">
                Join 100,000+ professionals who have accelerated their career with ResumeAI Pro.
              </p>
              <button 
                onClick={() => setShowTemplateModal(true)}
                className="bg-white text-[#004ac6] px-8 py-4 rounded-2xl font-bold text-base hover:scale-105 active:scale-95 transition-all shadow-md"
              >
                Get Started for Free
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full py-8 px-6 md:px-12 bg-white border-t border-[#c3c6d7]/30 max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex flex-col items-center md:items-start space-y-1 text-center md:text-left">
          <span className="font-extrabold text-xl text-[#191b23]">ResumeAI Pro</span>
          <p className="text-[#434655] text-xs">© 2026 ResumeAI Pro. Digital Craftsmanship.</p>
        </div>
        <div className="flex flex-wrap justify-center gap-6 text-xs text-[#434655]">
          <a href="#" className="hover:text-[#004ac6] transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-[#004ac6] transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-[#004ac6] transition-colors">Cookie Policy</a>
          <a href="#" className="hover:text-[#004ac6] transition-colors">Contact Us</a>
        </div>
      </footer>

      {/* Template Selection Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-100">
            {/* Header */}
            <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-[#faf8ff] shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#004ac6]/10 text-[#004ac6] rounded-xl flex items-center justify-center">
                  <Layout className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <h3 className="text-lg font-extrabold text-slate-900">Select a Starting Template</h3>
                  <p className="text-xs font-semibold text-slate-500">Pick any design to begin. You can change designs inside the editor anytime!</p>
                </div>
              </div>
              <button 
                onClick={() => setShowTemplateModal(false)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Grid content */}
            <div className="p-8 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#faf8ff]/50">
              {templates.map((tmpl) => (
                <div 
                  key={tmpl.id}
                  className="bg-white rounded-2xl border border-slate-200/80 hover:border-[#004ac6]/50 shadow-sm hover:shadow-md transition-all duration-300 p-5 flex flex-col justify-between group h-[290px] relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-3">
                    <span className="text-[10px] font-bold tracking-wider uppercase bg-[#004ac6]/10 text-[#004ac6] px-2.5 py-1 rounded-full">
                      {tmpl.badge}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="space-y-1 text-left">
                      <h4 className="text-base font-extrabold text-slate-900 group-hover:text-[#004ac6] transition-colors">
                        {tmpl.name}
                      </h4>
                      <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
                        {tmpl.description}
                      </p>
                    </div>

                    {/* Miniature Layout Preview Card */}
                    <div className={`p-3.5 bg-slate-50/50 rounded-xl border border-slate-100/80 ${tmpl.font} text-left pointer-events-none scale-95 origin-left opacity-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300`}>
                      <div className="space-y-1.5">
                        <div className="h-2 bg-slate-900/80 rounded w-1/3"></div>
                        <div className="h-1.5 bg-slate-300 rounded w-1/4"></div>
                        <div className="space-y-1 pt-1.5">
                          <div className="h-1 bg-slate-200 rounded w-full"></div>
                          <div className="h-1 bg-slate-200 rounded w-5/6"></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setShowTemplateModal(false);
                      onStart(tmpl.id);
                    }}
                    className="w-full mt-4 py-2.5 bg-[#004ac6] hover:bg-[#004ac6]/90 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm hover:shadow-[#004ac6]/10 transition-all active:scale-[0.98]"
                  >
                    <span>Use {tmpl.name}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
