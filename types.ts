export enum LeadStage {
  New = 'New',
  Contacted = 'Contacted',
  Proposal = 'Proposal',
  Negotiation = 'Negotiation',
  ClosedWon = 'Closed - Won',
  ClosedLost = 'Closed - Lost',
}

export enum TaskStatus {
  Todo = 'To Do',
  InProgress = 'In Progress',
  Completed = 'Completed',
}

export enum Priority {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
}

export enum DealStage {
  Prospecting = 'Prospecting',
  Qualification = 'Qualification',
  Proposal = 'Proposal',
  Negotiation = 'Negotiation',
  ClosedWon = 'Closed - Won',
  ClosedLost = 'Closed - Lost',
}

export enum TeamMemberStatus {
  Active = 'Active',
  Invited = 'Invited',
}

export type ContactCategory = 'Employee' | 'Partner' | 'Customer';

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  category: ContactCategory;
  avatarUrl: string;
}

export interface Lead {
  id: string;
  title: string;
  contactName: string;
  company: string;
  value: number;
  stage: LeadStage;
  closeDate: string;
  score: number;
  avatarUrl?: string;
}

export interface Task {
  id: string;
  title: string;
  dueDate: string;
  priority: Priority;
  status: TaskStatus;
  assignedTo?: string; // Contact name or user name
}

export interface Deal {
    id: string;
    title: string;
    contactName: string;
    value: number;
    stage: DealStage;
    closeDate: string;
    avatarUrl?: string;
}

export interface Invoice {
    id: string;
    invoiceNumber: string;
    contactName: string;
    amount: number;
    issueDate: string;
    dueDate: string;
    status: 'Draft' | 'Sent' | 'Paid' | 'Overdue';
}

export interface CalendarEvent {
    id: string;
    title: string;
    date: string; // YYYY-MM-DD
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Member';
  status: TeamMemberStatus;
  avatarUrl: string;
}

export interface Email {
  id: string;
  from: string;
  fromAddress?: string;
  subject: string;
  body: string;
  timestamp: string;
  read: boolean;
  folder: 'Inbox' | 'Sent' | 'Drafts' | 'Archived';
}

export type Page = 'dashboard' | 'contacts' | 'leads' | 'tasks' | 'deals' | 'invoices' | 'settings' | 'emails' | 'ai-assistant' | 'calendar' | 'team';