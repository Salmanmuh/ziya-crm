import { Contact, Lead, LeadStage, Task, TaskStatus, Priority, Deal, Invoice, DealStage, CalendarEvent, ContactCategory, TeamMember, TeamMemberStatus, Email } from './types';

export const contacts: Contact[] = [
  { id: '1', name: 'Robert Fox', email: 'robertfox@example.com', phone: '(671) 555-0110', location: 'Austin', category: 'Employee', avatarUrl: 'https://i.pravatar.cc/150?u=robertfox' },
  { id: '2', name: 'Cody Fisher', email: 'codyfisher@example.com', phone: '(671) 555-0110', location: 'Austin', category: 'Customer', avatarUrl: 'https://i.pravatar.cc/150?u=codyfisher' },
  { id: '3', name: 'Albert Flores', email: 'albertflores@example.com', phone: '(671) 555-0110', location: 'Austin', category: 'Partner', avatarUrl: 'https://i.pravatar.cc/150?u=albertflores' },
  { id: '4', name: 'Floyd Miles', email: 'floydmiles@example.com', phone: '(671) 555-0110', location: 'Austin', category: 'Employee', avatarUrl: 'https://i.pravatar.cc/150?u=floydmiles' },
  { id: '5', name: 'Arlene McCoy', email: 'arlenemccoy@example.com', phone: '(671) 555-0110', location: 'Austin', category: 'Partner', avatarUrl: 'https://i.pravatar.cc/150?u=arlenemccoy' },
  { id: '6', name: 'Jenny Wilson', email: 'jennywilson@example.com', phone: '(671) 555-0110', location: 'Austin', category: 'Customer', avatarUrl: 'https://i.pravatar.cc/150?u=jennywilson' },
  { id: '7', name: 'Jacob Jones', email: 'jacobjones@example.com', phone: '(671) 555-0110', location: 'Austin', category: 'Partner', avatarUrl: 'https://i.pravatar.cc/150?u=jacobjones' },
  { id: '8', name: 'Wade Warren', email: 'wadewarren@example.com', phone: '(671) 555-0110', location: 'Austin', category: 'Partner', avatarUrl: 'https://i.pravatar.cc/150?u=wadewarren' },
  { id: '9', name: 'Devon Lane', email: 'devonlane@example.com', phone: '(671) 555-0110', location: 'Austin', category: 'Employee', avatarUrl: 'https://i.pravatar.cc/150?u=devonlane' },
  { id: '10', name: 'Kristin Watson', email: 'kristinwatson@example.com', phone: '(671) 555-0110', location: 'Austin', category: 'Customer', avatarUrl: 'https://i.pravatar.cc/150?u=kristinwatson' },
  { id: '11', name: 'Annette Black', email: 'annetteblack@example.com', phone: '(671) 555-0110', location: 'Austin', category: 'Employee', avatarUrl: 'https://i.pravatar.cc/150?u=annetteblack' },
  { id: '12', name: 'Kathryn Murphy', email: 'kathrynmurphy@example.com', phone: '(671) 555-0110', location: 'Austin', category: 'Customer', avatarUrl: 'https://i.pravatar.cc/150?u=kathrynmurphy' },
];


export const leads: Lead[] = [
  { id: 'l1', title: 'New Website Design', contactName: 'John Doe', company: 'Alpha Inc.', value: 5000, stage: LeadStage.Proposal, closeDate: '2023-11-30', score: 30, avatarUrl: 'https://i.pravatar.cc/150?u=johndoe' },
  { id: 'l2', title: 'Mobile App Development', contactName: 'Jane Smith', company: 'Beta Co.', value: 15000, stage: LeadStage.Negotiation, closeDate: '2023-11-25', score: 50, avatarUrl: 'https://i.pravatar.cc/150?u=janesmith' },
  { id: 'l3', title: 'Marketing Campaign', contactName: 'Carlos Garcia', company: 'Gamma LLC', value: 7500, stage: LeadStage.Contacted, closeDate: '2023-12-10', score: 23 },
  { id: 'l4', title: 'Cloud Migration', contactName: 'Emily White', company: 'Delta Solutions', value: 25000, stage: LeadStage.ClosedWon, closeDate: '2023-10-15', score: 0 },
  { id: 'l5', title: 'IT Consulting', contactName: 'David Green', company: 'Epsilon Group', value: 3000, stage: LeadStage.New, closeDate: '2023-12-20', score: 8 },
  { id: 'l6', title: 'SEO Optimization', contactName: 'Olivia Blue', company: 'Zeta Ventures', value: 2000, stage: LeadStage.New, closeDate: '2023-12-18', score: 7 },
  { id: 'l7', title: 'Brand Identity', contactName: 'Aisha Khan', company: 'Data Dynamics', value: 8000, stage: LeadStage.Proposal, closeDate: '2023-11-28', score: 33 },
  { id: 'l8', title: 'API Integration', contactName: 'Marcus Chen', company: 'Solutions LLC', value: 12000, stage: LeadStage.ClosedLost, closeDate: '2023-09-30', score: 0 },
];

export const tasks: Task[] = [
  { id: 't1', title: 'Follow up with Jane Smith on proposal', dueDate: new Date().toISOString().split('T')[0], priority: Priority.High, status: TaskStatus.Todo },
  { id: 't2', title: 'Prepare presentation for Alpha Inc.', dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], priority: Priority.Medium, status: TaskStatus.InProgress },
  { id: 't3', title: 'Draft contract for Data Dynamics', dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], priority: Priority.Medium, status: TaskStatus.Todo },
  { id: 't4', title: 'Send invoice to Delta Solutions', dueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], priority: Priority.Low, status: TaskStatus.Completed },
  { id: 't5', title: 'Research new leads in the tech sector', dueDate: new Date().toISOString().split('T')[0], priority: Priority.Low, status: TaskStatus.Todo },
  { id: 't6', title: 'Onboarding call with Global Exports', dueDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], priority: Priority.High, status: TaskStatus.Completed },
];

export const deals: Deal[] = [
    { id: 'd1', title: 'Q4 Enterprise Software', contactName: 'Elena Rodriguez', value: 75000, stage: DealStage.Negotiation, closeDate: '2023-12-15', avatarUrl: 'https://i.pravatar.cc/150?u=elenarodriguez' },
    { id: 'd2', title: 'Annual Consulting Retainer', contactName: 'Marcus Chen', value: 50000, stage: DealStage.Proposal, closeDate: '2023-11-30' },
    { id: 'd3', title: 'Website Revamp Project', contactName: 'Leo Martinez', value: 12000, stage: DealStage.ClosedWon, closeDate: '2023-10-01' },
    { id: 'd4', title: 'New Marketing Platform', contactName: 'Aisha Khan', value: 35000, stage: DealStage.Qualification, closeDate: '2024-01-20' },
    { id: 'd5', title: 'Cloud Infrastructure Upgrade', contactName: 'Sophia Loren', value: 95000, stage: DealStage.Prospecting, closeDate: '2024-02-10' },
    { id: 'd6', title: 'Security Audit', contactName: 'Marcus Chen', value: 22000, stage: DealStage.ClosedLost, closeDate: '2023-11-05' },
];

export const invoices: Invoice[] = [
    { id: 'i1', invoiceNumber: 'INV-001', contactName: 'Leo Martinez', amount: 12000, issueDate: '2023-10-01', dueDate: '2023-10-31', status: 'Paid' },
    { id: 'i2', invoiceNumber: 'INV-002', contactName: 'Aisha Khan', amount: 4000, issueDate: '2023-10-15', dueDate: '2023-11-15', status: 'Sent' },
    { id: 'i3', invoiceNumber: 'INV-003', contactName: 'Global Exports', amount: 8500, issueDate: '2023-09-20', dueDate: '2023-10-20', status: 'Overdue' },
];

const today = new Date();
const currentYear = today.getFullYear();
const currentMonth = today.getMonth() + 1; // getMonth() is 0-indexed

export const calendarEvents: CalendarEvent[] = [
    { id: 'e1', title: 'Project Kick-off: Market.io', date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-10` },
    { id: 'e2', title: 'Follow-up: Akash Singh', date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-10` },
    { id: 'e3', title: 'Call with Sneha Rao', date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-15` },
    { id: 'e4', title: 'Team Sync', date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-15` },
    { id: 'e5', title: 'Submit Proposal to Innovate Corp', date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-22` },
];

export const teamMembers: TeamMember[] = [
  { id: 'tm1', name: 'Salman', email: 'salman@webinoventix.com', role: 'Admin', status: TeamMemberStatus.Active, avatarUrl: 'https://i.pravatar.cc/150?u=salman' },
  { id: 'tm2', name: 'Divya', email: 'divya@webinoventix.com', role: 'Member', status: TeamMemberStatus.Active, avatarUrl: 'https://i.pravatar.cc/150?u=divya' },
  { id: 'tm3', name: 'New Member', email: 'new.member@example.com', role: 'Member', status: TeamMemberStatus.Invited, avatarUrl: 'https://i.pravatar.cc/150?u=newmember' },
];

export const emails: Email[] = [
    { id: 'em1', from: 'Elena Rodriguez', fromAddress: 'elena.r@example.com', subject: 'Re: Q4 Enterprise Software Proposal', body: 'Hi, thanks for sending that over. We are reviewing it and will get back to you by Friday.', timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), read: false, folder: 'Inbox' },
    { id: 'em2', from: 'You', fromAddress: 'salman@webinoventix.com', subject: 'Follow-up on Annual Retainer', body: 'Hi Marcus, just wanted to follow up on our discussion last week regarding the annual consulting retainer. Let me know if you have any questions.', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), read: true, folder: 'Sent' },
    { id: 'em3', from: 'Aisha Khan', fromAddress: 'a.khan@example.com', subject: 'Quick Question about Marketing Platform', body: 'Could you clarify the data integration capabilities? We use Hubspot and Salesforce.', timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), read: true, folder: 'Inbox' },
    { id: 'em4', from: 'You', fromAddress: 'salman@webinoventix.com', subject: 'Draft: Website Revamp Kick-off', body: 'Team, let\'s schedule the kick-off meeting for the website revamp project for next Tuesday.', timestamp: new Date().toISOString(), read: true, folder: 'Drafts' },
    { id: 'em5', from: 'Newsletter Bot', fromAddress: 'newsletter@example.com', subject: 'Your Weekly Digest', body: 'Here is your weekly summary of industry news...', timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), read: true, folder: 'Archived' },
];