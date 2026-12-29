/**
 * Business details. Every value in brackets is a placeholder: replace it with PKP's real
 * information before launch. Never invent contact details, partners, statistics or reviews.
 */
export const site = {
  name: "PKP Career Connect",
  legalName: "[PKP Job Consultancy registered name]",
  tagline: "Your Career. Our Commitment.",
  email: "[business email]",
  phone: "[phone number]",
  whatsapp: "[WhatsApp number]",
  address: "[office address]",
  gstin: "[GSTIN]",
  grievanceOfficer: "[grievance officer name and email]",
  social: [
    { label: "LinkedIn", href: "#" },
    { label: "Instagram", href: "#" },
    { label: "YouTube", href: "#" },
  ],
} as const;

export type Service = { slug: string; name: string; summary: string; icon: string };

export const services: Service[] = [
  { slug: "job-placement", name: "Job Placement", summary: "Get matched with verified employers and track every application.", icon: "briefcase" },
  { slug: "resume-building", name: "Resume Building", summary: "ATS-friendly resumes for freshers, professionals and executives.", icon: "file" },
  { slug: "interview-preparation", name: "Interview Preparation", summary: "Mock interviews and coaching for technical, HR and managerial rounds.", icon: "chat" },
  { slug: "career-counselling", name: "Career Counselling", summary: "One-to-one guidance on career paths, transitions and restarts.", icon: "compass" },
  { slug: "corporate-hiring", name: "Corporate Hiring", summary: "Permanent, contract and bulk hiring handled by PKP recruiters.", icon: "building" },
  { slug: "mentorship", name: "Career Mentorship", summary: "Learn from experienced professionals in your field.", icon: "users" },
];

export const legalPages: Record<string, string> = {
  privacy: "Privacy Policy",
  terms: "Terms and Conditions",
  refunds: "Refund Policy",
  disclaimer: "Disclaimer",
  cookies: "Cookie Policy",
  grievance: "Grievance and Support",
};
