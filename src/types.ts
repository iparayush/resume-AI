export interface WorkExperience {
  id: string;
  companyName: string;
  jobTitle: string;
  location: string;
  startDate: string;
  endDate: string;
  isPresent: boolean;
  responsibilities: string;
}

export interface ResumeData {
  id: string;
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  experience: WorkExperience[];
  education: {
    school: string;
    degree: string;
    duration: string;
  }[];
  skills: string[];
  atsScore: number;
  status: 'Completed' | 'Draft';
  lastUpdated: string;
  template?: string;
}
