export type Role = 'student' | 'admin';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  photoURL?: string | null;
  city?: string;
  createdAt?: number;
  blocked?: boolean;
  courseId?: string;         // the course this student is registered for
  courseName?: string;
  registrationNo?: string;   // set by an admin when the certificate is issued
}

export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface Course {
  id: string;
  title: string;
  slug: string;
  category: string;          // Civil CADD | Mechanical CADD | ...
  software?: string;         // AutoCAD, Revit ...
  shortDescription: string;
  description: string;
  outcomes: string[];
  syllabus: string[];
  price: number;
  mrp?: number;
  durationWeeks?: number;
  level: CourseLevel;
  language?: string;
  thumbnailUrl?: string;
  previewVideoUrl?: string;
  certificate?: boolean;
  certificateTemplate?: string; // id in certificateTemplates
  published: boolean;
  studentsCount?: number;
  rating?: number;
  createdAt?: number;
  updatedAt?: number;
}

export interface SoftwareTopic {
  name: string;
  body: string;
  topics?: string[];
}

export interface Program {
  slug: string;              // also the document id
  name: string;              // courses link to a program through `category`
  breadcrumb: string;
  heading: string;
  intro: string[];
  softwareNote: { title: string; body: string[] };
  software: SoftwareTopic[];
  order: number;
  demo?: boolean;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  durationSeconds?: number;
  order: number;
  isFreePreview?: boolean;
  createdAt?: number;
}

/** Kept apart from the lesson, in courses/{id}/videos/{lessonId}: only sent once the video is open. */
export interface LessonVideo {
  url: string;
  publicId?: string;
  resourceUrl?: string;
  after: string;             // lesson that must be finished first, '' for the first one
  free: boolean;             // same as the lesson's isFreePreview
}

export type PaymentStatus = 'pending' | 'approved' | 'rejected';

export interface Payment {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  courseId: string;
  courseTitle: string;
  amount: number;
  utr: string;
  screenshotUrl: string;
  status: PaymentStatus;
  note?: string;
  adminNote?: string;
  createdAt: number;
  reviewedAt?: number;
  reviewedBy?: string;
}

export interface Enrollment {
  id: string;              // `${userId}_${courseId}`
  userId: string;
  courseId: string;
  courseTitle: string;
  paymentId: string;
  active: boolean;
  enrolledAt: number;
  progress?: Record<string, unknown>; // lesson id -> when it was fully watched
  lastWatched?: string;
}

export interface PaymentSettings {
  upiId: string;
  accountName: string;
  qrImageUrl: string;
  bankName?: string;
  accountNumber?: string;
  ifsc?: string;
  instructions: string;
  supportPhone?: string;
  updatedAt?: number;
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  courseCategory: string;
  message: string;
  source: 'home' | 'career' | 'contact' | 'live-class';
  handled?: boolean;
  createdAt: number;
}

export interface FranchiseApplication {
  id: string;
  name: string;
  qualification: string;
  phone: string;
  email: string;
  address: string;
  occupation: string;
  field: string;
  businessCategory: string;
  location: string;
  investmentRange: string;
  otherInfo?: string;
  referral?: string;
  queries?: string;
  handled?: boolean;
  createdAt: number;
}

export interface StudentCertificate {
  id: string;              // registration number
  registrationNo: string;
  studentName: string;
  courseName: string;
  programName?: string;
  courseId?: string;
  template?: string;       // id in certificateTemplates
  software?: string;       // second line of the side panel
  centre?: string;         // "At" line, when it differs from the design's own centre
  during?: string;         // training period, as printed
  photo?: string;          // small data URL
  grade?: string;
  issuedOn: number;
  valid: boolean;
  demo?: boolean;          // sample record, marked as such on the certificate
}

/** One certificate design. Its picture is kept apart, in files/background, so lists stay light. */
export interface CertificateTemplate {
  id: string;
  name: string;
  stream: string;          // first line of the side panel, e.g. "Civil Engineer"
  centre: string;          // printed on the "At" line
  preview: string;         // small data URL
  order: number;
}
