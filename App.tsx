import React, { useState, useEffect, useCallback } from 'react';
import { Layout } from './components/Layout';
import LoginPage from './pages/Login';
import CreateAccountPage from './pages/CreateAccount';
import ForgotPasswordPage from './pages/ForgotPassword';
import DashboardPage from './pages/Dashboard';
import ContactsPage from './pages/Contacts';
import LeadsPage from './pages/Leads';
import TasksPage from './pages/Tasks';
import DealsPage from './pages/Deals';
import CalendarPage from './pages/Calendar';
import TeamPage from './pages/Team';
import EmailsPage from './pages/Emails';
import AIAssistantPage from './pages/AIAssistant';
import SettingsPage from './pages/Settings';
import type { Page, Contact, Lead, Task, Deal, Invoice, TeamMember, Email } from './types';
import { TaskStatus, TeamMemberStatus } from './types';
// Removed initial data imports to be API-driven

type AuthStatus = 'login' | 'signup' | 'forgot' | 'loggedIn';

// --- API Simulation Functions ---
// In a real app, these would be in a separate api.ts file and use fetch()
const api = {
    async login(email: string) {
        // SIMULATE: In a real app, this would return a user object and a JWT token
        const response = await fetch(`/api/v1/auth/login`, { method: 'POST', body: JSON.stringify({ email }) });
        if (!response.ok) throw new Error('Login failed');
        return response.json();
    },
    async signup(name: string, email: string) {
        const response = await fetch(`/api/v1/auth/signup`, { method: 'POST', body: JSON.stringify({ name, email }) });
        if (!response.ok) throw new Error('Signup failed');
        return response.json();
    },
    async fetchAllData() {
        // SIMULATE: Fetch all initial data in one go for efficiency
        const response = await fetch(`/api/v1/data/initial`);
        if (!response.ok) throw new Error('Failed to fetch data');
        return response.json();
    },
    async save<T extends {id: string}>(resource: string, data: Partial<T>): Promise<T> {
        const url = data.id ? `/api/v1/${resource}/${data.id}` : `/api/v1/${resource}`;
        const method = data.id ? 'PUT' : 'POST';
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error(`Failed to save ${resource}`);
        return response.json();
    },
    async delete(resource: string, id: string): Promise<{ id: string }> {
        const response = await fetch(`/api/v1/${resource}/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error(`Failed to delete ${resource}`);
        return { id }; // Return the ID of the deleted item
    }
};

const App: React.FC = () => {
    const [authStatus, setAuthStatus] = useState<AuthStatus>('login');
    const [currentUser, setCurrentUser] = useState<TeamMember | null>(null);
    const [activePage, setActivePage] = useState<Page>('dashboard');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Data states initialized as empty
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [leads, setLeads] = useState<Lead[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [deals, setDeals] = useState<Deal[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
    const [emails, setEmails] = useState<Email[]>([]);

    useEffect(() => {
        const isDarkMode = localStorage.getItem('theme') === 'dark';
        if (isDarkMode) document.documentElement.classList.add('dark');
        // We'll attempt to verify auth on load later. For now, just start at login.
        setIsLoading(false);
    }, []);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            // This would fetch data for the logged-in user
            const data = await api.fetchAllData();
            setContacts(data.contacts);
            setLeads(data.leads);
            setTasks(data.tasks);
            setDeals(data.deals);
            setInvoices(data.invoices);
            setTeamMembers(data.teamMembers);
            setEmails(data.emails);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const handleLogin = async (email: string, name?: string) => {
        try {
            const user = name ? await api.signup(name, email) : await api.login(email);
            setCurrentUser(user);
            await fetchData(); // Fetch data after successful login
            setAuthStatus('loggedIn');
            setActivePage('dashboard');
        } catch (err: any) {
            alert(err.message || "Authentication failed. Please try again.");
        }
    };

    const handleLogout = () => {
        // SIMULATE: Would also call an API endpoint to invalidate token
        setCurrentUser(null);
        setAuthStatus('login');
        // Clear all data on logout
        setContacts([]); setLeads([]); setTasks([]); setDeals([]); setInvoices([]); setTeamMembers([]); setEmails([]);
    };
    
    const handleUpdateUser = async (updatedUser: TeamMember) => {
        const savedUser = await api.save<TeamMember>('users', updatedUser);
        setCurrentUser(savedUser);
        setTeamMembers(team => team.map(member => member.id === savedUser.id ? savedUser : member));
    };

    // Generic Handlers using the API
    const createHandler = <T extends {id: string}>(setter: React.Dispatch<React.SetStateAction<T[]>>, resource: string) => 
        async (item: Omit<T, 'id'>) => {
            // FIX: Cast `item` to `Partial<T>` to align with the `api.save` function's parameter type, resolving a TypeScript error.
            const newItem = await api.save<T>(resource, item as Partial<T>);
            setter(prev => [...prev, newItem]);
        };

    const updateHandler = <T extends {id: string}>(setter: React.Dispatch<React.SetStateAction<T[]>>, resource: string) => 
        async (item: T) => {
            const updatedItem = await api.save<T>(resource, item);
            setter(prev => prev.map(i => i.id === updatedItem.id ? updatedItem : i));
        };

    const deleteHandler = <T extends {id: string}>(setter: React.Dispatch<React.SetStateAction<T[]>>, resource: string) => 
        async (id: string) => {
            await api.delete(resource, id);
            setter(prev => prev.filter(i => i.id !== id));
        };
    
    const handleToggleTask = (id: string) => {
        const task = tasks.find(t => t.id === id);
        if (task) {
            const newStatus = task.status === TaskStatus.Completed ? TaskStatus.Todo : TaskStatus.Completed;
            updateHandler(setTasks, 'tasks')({ ...task, status: newStatus });
        }
    };

    if (isLoading && !currentUser) {
        return <div className="flex h-screen items-center justify-center">Loading...</div>; // Simple global loader
    }

    if (!currentUser) {
        switch (authStatus) {
            case 'login': return <LoginPage onLogin={handleLogin} onNavigate={setAuthStatus} />;
            case 'signup': return <CreateAccountPage onLogin={handleLogin} onNavigate={setAuthStatus} />;
            case 'forgot': return <ForgotPasswordPage onNavigate={setAuthStatus} />;
            default: setAuthStatus('login'); return <LoginPage onLogin={handleLogin} onNavigate={setAuthStatus} />;
        }
    }

    const renderPage = () => {
        if (isLoading) return <div className="text-center p-10">Loading your data...</div>;
        if (error) return <div className="text-center p-10 text-red-500">Error: {error}</div>;

        switch (activePage) {
            case 'dashboard': return <DashboardPage deals={deals} tasks={tasks} leads={leads} onToggleTask={handleToggleTask} setActivePage={setActivePage} />;
            case 'contacts': return <ContactsPage contacts={contacts} addContact={createHandler(setContacts, 'contacts')} updateContact={updateHandler(setContacts, 'contacts')} deleteContact={deleteHandler(setContacts, 'contacts')} />;
            case 'leads': return <LeadsPage leads={leads} setLeads={setLeads} />;
            case 'tasks': return <TasksPage tasks={tasks} onToggleStatus={handleToggleTask} onAddTask={createHandler(setTasks, 'tasks')} onUpdateTask={updateHandler(setTasks, 'tasks')} onDeleteTask={deleteHandler(setTasks, 'tasks')} />;
            case 'deals': return <DealsPage deals={deals} setDeals={setDeals} />;
            case 'calendar': return <CalendarPage />;
            case 'team': return <TeamPage teamMembers={teamMembers} onAddMember={createHandler(setTeamMembers, 'team')} onUpdateMember={updateHandler(setTeamMembers, 'team')} onDeleteMember={deleteHandler(setTeamMembers, 'team')} />;
            case 'emails': return <EmailsPage emails={emails} setEmails={setEmails} />;
            case 'ai-assistant': return <AIAssistantPage currentUser={currentUser} />;
            case 'settings': return <SettingsPage currentUser={currentUser} onUpdateUser={handleUpdateUser} teamMembers={teamMembers} />;
            default: return <div>Page not found</div>;
        }
    };

    return (
        <Layout activePage={activePage} setActivePage={setActivePage} onLogout={handleLogout} currentUser={currentUser}>
            {renderPage()}
        </Layout>
    );
};

export default App;