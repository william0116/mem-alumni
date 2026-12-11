export type MemberStatus = "unclaimed" | "active" | "hidden";

export interface Contact {
  wechat?: string;
  phone?: string;
  email?: string;
}

export interface Member {
  id: string;
  realName: string;
  cohortId: string;
  classId?: string;
  avatarUrl?: string;
  headline: string;
  company?: string;
  title?: string;
  industry?: string;
  city?: string;
  currentFocus?: string;
  offerTags: string[];
  needTags: string[];
  bio?: string;
  status: MemberStatus;
  contact?: Contact;
}

export interface Cohort {
  id: string;
  label: string;
  enrollYear: number;
}

export type RequestStatus = "pending" | "approved" | "rejected";

export interface ContactRequest {
  id: string;
  requesterId: string;
  targetId: string;
  message: string;
  status: RequestStatus;
  createdAt: number;
}
