export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
export type TimeSlot = 'Morning' | 'Afternoon' | 'Evening' | 'Flexible';
export type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
export type LocationType = 'in-person' | 'remote' | 'hybrid';
export type UrgencyLevel = 'Low' | 'Medium' | 'High' | 'Immediate Emergency';
export type OpportunityStatus = 'open' | 'in-progress' | 'completed' | 'closed';
export type ApplicationStatus = 'pending' | 'accepted' | 'waitlist' | 'rejected';
export type TaskStatus = 'todo' | 'in-progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';
export type ShiftStatus = 'upcoming' | 'checked-in' | 'completed' | 'missed';
export type VerificationStatus = 'verified' | 'pending_verification' | 'disputed';

export interface Badge {
  id: string;
  title: string;
  icon: string;
  description: string;
  earnedDate: string;
  category: 'hours' | 'skills' | 'consistency' | 'impact';
}

export interface VolunteerProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bio: string;
  location: string; // e.g. "South Delhi, New Delhi"
  state?: string;
  travelRadiusKm: number;
  remotePreference: 'in-person' | 'remote' | 'hybrid' | 'any';
  skills: string[];
  interests: string[]; // causes
  availability: {
    days: DayOfWeek[];
    timeSlots: TimeSlot[];
    hoursPerWeek: number;
  };
  experienceLevel: ExperienceLevel;
  verifiedHours: number;
  badges: Badge[];
  completedProjectsCount: number;
  rating: number;
  reviewsCount: number;
  certifications: string[];
  phone?: string;
  languages?: string[];
  resumeFileName?: string;
  resumeFileSize?: number;
  resumeUploadedAt?: string;
  resumeDataUrl?: string;
}

export interface NGO {
  id: string;
  name: string;
  logo: string;
  mission: string;
  category: string;
  location: string; // e.g. "Sarita Vihar, New Delhi"
  region?: string; // "Delhi NCR"
  verified: boolean;
  darpanId?: string; // NITI Aayog NGO Darpan Registration
  fcraRegistrationNo?: string; // MHA FCRA Registration No. (optional)
  registration12A?: string; // Income Tax 12A / 12AB Registration No.
  taxExemption?: string; // e.g. "80G & 12A Certified"
  contactEmail: string;
  phone: string;
  website: string;
  rating: number;
  reviewsCount: number;
  activeOpportunitiesCount: number;
  foundedYear: number;
}

export interface ShiftSchedule {
  id: string;
  date: string; // YYYY-MM-DD
  dayOfWeek: DayOfWeek;
  startTime: string; // e.g. "08:30 AM IST"
  endTime: string;   // e.g. "12:00 PM IST"
  capacity: number;
  enrolled: number;
  notes?: string;
}

export interface Opportunity {
  id: string;
  ngoId: string;
  ngoName: string;
  ngoLogo: string;
  ngoVerified: boolean;
  title: string;
  description: string;
  category: string;
  causes: string[];
  location: string; // e.g. "Yamuna Bank, East Delhi"
  locationType: LocationType;
  address: string;
  metroStation?: string; // Nearest Delhi Metro station (very helpful in Delhi NCR!)
  requiredSkills: string[];
  preferredSkills: string[];
  requiredExperience: ExperienceLevel | 'Any';
  timeCommitment: string;
  dateRange: {
    start: string;
    end: string;
  };
  shifts: ShiftSchedule[];
  spotsTotal: number;
  spotsFilled: number;
  urgency: UrgencyLevel;
  impactPerk: string;
  prerequisites: string[];
  status: OpportunityStatus;
  createdAt: string;
  bannerImage?: string;
}

export interface CompatibilityScoreBreakdown {
  overallScore: number; // 0 - 100
  skillsScore: number;
  interestsScore: number;
  availabilityScore: number;
  experienceScore: number;
  locationScore: number;
  matchHighlights: string[];
  growthOpportunities: string[];
  matchedSkills: string[];
  missingSkills: string[];
}

export interface Application {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  volunteerId: string;
  volunteerName: string;
  volunteerAvatar: string;
  volunteerEmail: string;
  volunteerExperience: ExperienceLevel;
  appliedAt: string;
  status: ApplicationStatus;
  notes: string;
  matchScore: number;
  matchBreakdown: CompatibilityScoreBreakdown;
  assignedShiftId?: string;
}

export interface ScheduleShift {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  ngoName: string;
  ngoLogo: string;
  date: string; // YYYY-MM-DD
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  location: string;
  locationType: LocationType;
  status: ShiftStatus;
  checkInTime?: string;
  checkInAt?: string;
  checkOutTime?: string;
  loggedHours?: number;
  supervisorNotes?: string;
}

export interface Task {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  title: string;
  description: string;
  assignedToVolunteerId?: string;
  assignedToVolunteerName?: string;
  assignedToVolunteerAvatar?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  commentsCount?: number;
}

export interface ParticipationRecord {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  ngoName: string;
  ngoCategory: string;
  completedDate: string;
  hoursLogged: number;
  status: VerificationStatus;
  role: string;
  impactMetric: string;
  supervisorName: string;
  certificateId?: string;
}

export interface FeedbackReview {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  fromType: 'volunteer' | 'ngo';
  fromName: string;
  fromAvatar?: string;
  toName: string;
  rating: number;
  tags: string[];
  comment: string;
  date: string;
  verifiedParticipation: boolean;
}

export interface Certificate {
  id: string;
  verificationCode: string;
  volunteerName: string;
  volunteerEmail: string;
  ngoName: string;
  opportunityTitle: string;
  category: string;
  hoursCompleted: number;
  issueDate: string;
  completionDate: string;
  signatoryName: string;
  signatoryTitle: string;
  organizationRegistration?: string; // e.g. "NITI Aayog Darpan: DL/2018/019842"
}

export type UserRole = 'volunteer' | 'ngo' | 'admin';
export type ComplaintStatus = 'open' | 'investigating' | 'resolved';
export type ComplaintPriority = 'low' | 'medium' | 'high';

export interface ComplaintTicket {
  id: string;
  raisedByRole: 'volunteer' | 'ngo';
  raisedByName: string;
  raisedByEmail: string;
  againstName: string;
  category: 'Shift & Attendance' | 'Verification' | 'Conduct & Safety' | 'Payment / Expenses' | 'Technical' | 'Other';
  priority: ComplaintPriority;
  subject: string;
  description: string;
  status: ComplaintStatus;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  interests?: string[];
  resumeFileName?: string;
  ngoFocusArea?: string;
  darpanId?: string;
  fcraRegistrationNo?: string;
  registration12A?: string;
  lastLoginAt: string;
}
