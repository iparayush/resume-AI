import { ResumeData } from "../types";

export const MOCK_RESUMES: ResumeData[] = [
  {
    id: "product-designer",
    fullName: "Alex Miller",
    jobTitle: "Senior Product Designer",
    email: "alex.miller@email.com",
    phone: "(555) 012-3456",
    location: "San Francisco, CA",
    summary: "Dedicated professional with over 8 years of experience in digital product strategy and AI implementation.",
    experience: [
      {
        id: "exp-1",
        companyName: "Creative Cloud Inc.",
        jobTitle: "Senior Product Designer",
        location: "San Francisco",
        startDate: "2019",
        endDate: "Present",
        isPresent: true,
        responsibilities: "• Spearheaded the redesign of core UX architecture, resulting in a 40% increase in user retention.\n• Implemented AI-driven workflow suggestions that reduced average task time by 15 minutes.\n• Led a cross-functional team of 12 designers and engineers to launch \"Vision-First\" mobile interface."
      }
    ],
    education: [
      {
        school: "University of California, Berkeley",
        degree: "B.S. in Cognitive Science",
        duration: "2011 — 2015"
      }
    ],
    skills: ["Strategic Planning", "Team Leadership", "Scalable Architecture", "Figma Prototyping", "Design Systems"],
    atsScore: 88,
    status: "Completed",
    lastUpdated: "2 days ago"
  },
  {
    id: "senior-fe-engineer",
    fullName: "Alex Miller",
    jobTitle: "Senior Software Architect",
    email: "alex.miller@example.com",
    phone: "+1 (555) 000-1111",
    location: "New York, NY",
    summary: "",
    experience: [
      {
        id: "exp-2",
        companyName: "Global Tech Solutions",
        jobTitle: "Senior Software Architect",
        location: "New York, NY",
        startDate: "Jan 2021",
        endDate: "Present",
        isPresent: true,
        responsibilities: ""
      }
    ],
    education: [
      {
        school: "Columbia University",
        degree: "M.S. in Computer Science",
        duration: "2016 — 2018"
      }
    ],
    skills: ["Strategic Planning", "Team Leadership", "Scalable Architecture", "React", "Node.js"],
    atsScore: 42,
    status: "Draft",
    lastUpdated: "5h ago"
  },
  {
    id: "ux-researcher",
    fullName: "Alex Miller",
    jobTitle: "UX Researcher",
    email: "alex.miller@research.co",
    phone: "(555) 321-7654",
    location: "Seattle, WA",
    summary: "Inquisitive and analytical UX Researcher with 6+ years of experience conducting usability studies, user interviews, and field research for Fortune 500 tech companies.",
    experience: [
      {
        id: "exp-3",
        companyName: "Nexus Analytics",
        jobTitle: "Lead UX Researcher",
        location: "Seattle, WA",
        startDate: "2020",
        endDate: "Present",
        isPresent: true,
        responsibilities: "• Spearheaded research campaigns for 5 major product launches, boosting active user adoption by 25%.\n• Designed and conducted 50+ remote and in-person usability studies to optimize conversion funnel paths.\n• Fostered a culture of user-centric development by running weekly cross-functional empathy workshops."
      }
    ],
    education: [
      {
        school: "University of Washington",
        degree: "M.S. in Human-Computer Interaction",
        duration: "2013 — 2015"
      }
    ],
    skills: ["Usability Testing", "User Interviews", "Data Synthesis", "A/B Testing", "Information Architecture"],
    atsScore: 94,
    status: "Completed",
    lastUpdated: "1 week ago"
  }
];
