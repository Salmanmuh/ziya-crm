import React, { useState, useMemo, useRef, useEffect } from 'react';
import type { Email } from '../types';
import { Button, Modal, Input, Label, Textarea } from '../components/UI';
import { InboxIcon, SendIcon, Edit3Icon, ArchiveIcon, Trash2Icon, PlusIcon, ReplyIcon, ForwardIcon, MailOpenIcon, ChevronDownIcon, SparklesIcon, ChevronLeftIcon } from '../components/Icons';
// FIX: Import `GoogleGenAI` and `Type` for AI functionality and JSON schema.
import { GoogleGenAI, Type } from '@google/genai';

type Folder = 'Inbox' | 'Sent' | 'Drafts' | 'Archived';
type ComposeMode = 'new' | 'reply' | 'forward';

const formatEmailDate = (isoString: string) => {
    const date = new Date(isoString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
    }
    return date.toLocaleDateString();
};

const formatQuote = (email: Email) => {
    return `
\n\n----- Original Message -----
From: ${email.from} <${email.fromAddress}>
Sent: ${new Date(email.timestamp).toLocaleString()}
Subject: ${email.subject}

${email.body}
    `;
};

const folders: { name: Folder; icon: React.FC<{className?: string}> }[] = [
    { name: 'Inbox', icon: InboxIcon },
    { name: 'Sent', icon: SendIcon },
    { name: 'Drafts', icon: Edit3Icon },
    { name: 'Archived', icon: ArchiveIcon },
];

const MoveToFolderDropdown: React.FC<{ 
    currentFolder: Folder;
    onSelect: (folder: Folder) => void; 
}> = ({ currentFolder, onSelect }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const availableFolders = folders.map(f => f.name).filter(f => f !== currentFolder);

    return (
        <div className="relative" ref={dropdownRef}>
            <Button variant="ghost" size="sm" onClick={() => setIsOpen(!isOpen)}>
                <ArchiveIcon className="w-4 h-4 mr-1" /> Move <ChevronDownIcon className="w-4 h-4 ml-1" />
            </Button>
            {isOpen && (
                <div className="absolute right-0 mt-1 w-40 bg-white rounded-md shadow-lg border border-gray-200 z-10 dark:bg-gray-700 dark:border-gray-600">
                    {availableFolders.map(folder => (
                        <button key={folder} onClick={() => { onSelect(folder); setIsOpen(false); }} className="w-full text-left flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-600">
                           {folder}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

interface EmailsPageProps {
    emails: Email[];
    setEmails: React.Dispatch<React.SetStateAction<Email[]>>;
}

const EmailsPage: React.FC<EmailsPageProps> = ({ emails, setEmails }) => {
    const [activeFolder, setActiveFolder] = useState<Folder>('Inbox');
    const [selectedEmailId, setSelectedEmailId] = useState<string | null>(emails.find(e => e.folder === 'Inbox')?.id || null);
    const [isComposeModalOpen, setComposeModalOpen] = useState(false);
    
    // State for compose modal
    const [composeMode, setComposeMode] = useState<ComposeMode>('new');
    const [composeBaseEmail, setComposeBaseEmail] = useState<Email | null>(null);
    const [composeTo, setComposeTo] = useState('');
    const [composeSubject, setComposeSubject] = useState('');
    const [composeBody, setComposeBody] = useState('');
    const [isAiGenerating, setIsAiGenerating] = useState(false);
    
    // State for mobile view navigation
    const [mobileView, setMobileView] = useState<'folders' | 'list' | 'content'>('folders');


    const handleSelectEmail = (id: string) => {
        setSelectedEmailId(id);
        setEmails(prev => prev.map(e => e.id === id ? { ...e, read: true } : e));
        setMobileView('content');
    };
    
    const handleDeleteEmail = (id: string) => {
        if (window.confirm('Are you sure you want to delete this email?')) {
            setEmails(prev => prev.filter(e => e.id !== id));
            if(selectedEmailId === id) {
                const remainingEmails = emails.filter(e => e.folder === activeFolder && e.id !== id);
                setSelectedEmailId(remainingEmails.length > 0 ? remainingEmails[0].id : null);
                if (mobileView === 'content') setMobileView('list');
            }
        }
    };

    const handleMarkUnread = (emailId: string) => {
        setEmails(prev => prev.map(e => e.id === emailId ? { ...e, read: false } : e));
        if (selectedEmailId === emailId) {
            setSelectedEmailId(null);
            if (mobileView === 'content') setMobileView('list');
        }
    };

    const handleMoveEmail = (emailId: string, targetFolder: Folder) => {
        setEmails(prev => prev.map(e => e.id === emailId ? { ...e, folder: targetFolder } : e));
        if (selectedEmailId === emailId) {
            setSelectedEmailId(null);
            if (mobileView === 'content') setMobileView('list');
        }
    };
    
    const openComposeModal = (mode: ComposeMode, baseEmail: Email | null) => {
        setComposeMode(mode);
        setComposeBaseEmail(baseEmail);

        if (mode === 'reply' && baseEmail) {
            setComposeTo(baseEmail.fromAddress || '');
            setComposeSubject(`Re: ${baseEmail.subject}`);
            setComposeBody(formatQuote(baseEmail));
        } else if (mode === 'forward' && baseEmail) {
            setComposeTo('');
            setComposeSubject(`Fwd: ${baseEmail.subject}`);
            setComposeBody(formatQuote(baseEmail));
        } else {
            setComposeTo('');
            setComposeSubject('');
            setComposeBody('');
        }

        setComposeModalOpen(true);
    };

    const handleSendEmail = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const newEmail: Email = {
            id: `em${Date.now()}`,
            from: 'You',
            fromAddress: 'salman@webinoventix.com',
            subject: composeSubject,
            body: composeBody,
            timestamp: new Date().toISOString(),
            read: true,
            folder: 'Sent'
        };
        setEmails(prev => [newEmail, ...prev]);
        setComposeModalOpen(false);
    };
    
    const handleAiGenerateProposal = async () => {
        setIsAiGenerating(true);
        try {
            // FIX: Use Gemini API to generate email content with a structured JSON response.
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Based on the current email draft, enhance it into a professional proposal email.
                Current Subject: "${composeSubject}"
                Current Body: "${composeBody}"
                The goal is to propose our company's services to a potential client. Generate a new subject line and a new email body.`,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            subject: {
                                type: Type.STRING,
                                description: "A compelling subject line for the email."
                            },
                            body: {
                                type: Type.STRING,
                                description: "The full body content of the email."
                            }
                        }
                    },
                    systemInstruction: "You are a world-class sales assistant working inside a CRM. Your task is to help users draft professional and effective business emails."
                }
            });
            
            const jsonString = response.text.trim();
            const generatedEmail = JSON.parse(jsonString);

            if (generatedEmail.subject) {
                setComposeSubject(generatedEmail.subject);
            }
            if (generatedEmail.body) {
                setComposeBody(generatedEmail.body);
            }

        } catch (error) {
            console.error("AI generation failed:", error);
            alert("Sorry, there was an error generating the email. Please try again.");
        } finally {
            setIsAiGenerating(false);
        }
    };


    const filteredEmails = emails.filter(e => e.folder === activeFolder).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    const selectedEmail = emails.find(e => e.id === selectedEmailId);

    const unreadCounts = emails.reduce((acc, email) => {
        if (!email.read && email.folder === 'Inbox') {
            acc.Inbox = (acc.Inbox || 0) + 1;
        }
        return acc;
    }, {} as Record<Folder, number>);

    const FolderList = (
        <nav className="space-y-1 p-4">
            {folders.map(folder => (
                <button 
                    key={folder.name}
                    onClick={() => { setActiveFolder(folder.name); setSelectedEmailId(null); setMobileView('list'); }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md font-medium transition-colors ${
                        activeFolder === folder.name ? 'bg-primary-100 text-primary-700 dark:bg-gray-700 dark:text-white' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                    }`}
                >
                    <div className="flex items-center">
                        <folder.icon className="w-5 h-5 mr-3" />
                        <span>{folder.name}</span>
                    </div>
                    {unreadCounts[folder.name] > 0 && (
                        <span className="bg-primary-600 text-white text-xs font-bold rounded-full px-2 py-0.5">{unreadCounts[folder.name]}</span>
                    )}
                </button>
            ))}
        </nav>
    );

    const EmailList = (
         <div className="flex-1 overflow-y-auto">
            {filteredEmails.map(email => (
                <div key={email.id} onClick={() => handleSelectEmail(email.id)}
                    className={`p-4 pl-8 border-b border-gray-100 cursor-pointer group relative dark:border-gray-700 ${selectedEmailId === email.id ? 'bg-primary-50 dark:bg-gray-700/50' : 'hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                >
                    {!email.read && (
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 w-2 h-2 bg-primary-500 rounded-full" title="Unread"></div>
                    )}
                    <div className="flex justify-between items-start">
                        <p className={`text-sm font-semibold ${!email.read ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-300'}`}>{email.from}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{formatEmailDate(email.timestamp)}</p>
                    </div>
                    <p className={`text-sm mt-1 truncate ${!email.read ? 'text-gray-800 dark:text-gray-100' : 'text-gray-600 dark:text-gray-300'}`}>{email.subject}</p>
                </div>
            ))}
        </div>
    );
    
    const EmailContent = selectedEmail ? (
        <>
            <div className="p-4 border-b border-gray-200 flex flex-col gap-2 dark:border-gray-700">
                <div className="flex items-center justify-between flex-wrap gap-2">
                     <h3 className="font-semibold text-gray-800 text-lg dark:text-white flex-1">{selectedEmail.subject}</h3>
                     <div className="flex items-center space-x-1">
                        <Button variant="ghost" size="sm" onClick={() => handleMarkUnread(selectedEmail.id)}><MailOpenIcon className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => handleDeleteEmail(selectedEmail.id)}><Trash2Icon className="w-4 h-4" /></Button>
                    </div>
                </div>
                 <p className="text-sm text-gray-500 dark:text-gray-400">From: {selectedEmail.from} &lt;{selectedEmail.fromAddress}&gt;</p>
                <div className="flex items-center space-x-1 mt-2">
                    <Button variant="secondary" size="sm" onClick={() => openComposeModal('reply', selectedEmail)}><ReplyIcon className="w-4 h-4 mr-1" />Reply</Button>
                    <Button variant="secondary" size="sm" onClick={() => openComposeModal('forward', selectedEmail)}><ForwardIcon className="w-4 h-4 mr-1" />Forward</Button>
                </div>
            </div>
            <div className="flex-1 p-6 overflow-y-auto whitespace-pre-wrap text-gray-700 text-sm leading-relaxed dark:text-gray-300">
                {selectedEmail.body}
            </div>
        </>
    ) : (
        <div className="flex-1 flex items-center justify-center text-gray-500 dark:text-gray-400">
            <p>{filteredEmails.length > 0 ? "Select an email to read" : "No emails in this folder"}</p>
        </div>
    );


    return (
        <div className="h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
                 <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Email</h1>
                    <p className="text-gray-500 mt-1 dark:text-gray-400">Manage your communications.</p>
                </div>
                <Button onClick={() => openComposeModal('new', null)}>
                    <PlusIcon className="w-5 h-5 mr-2" />
                    Compose
                </Button>
            </div>
            <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm flex overflow-hidden dark:bg-gray-800 dark:border-gray-700">
                {/* Desktop View */}
                <div className="hidden md:flex w-full">
                    <div className="w-64 border-r border-gray-200 flex-shrink-0 dark:border-gray-700">
                        {FolderList}
                    </div>
                    <div className="w-96 border-r border-gray-200 flex flex-col flex-shrink-0 dark:border-gray-700">
                        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                            <h2 className="text-lg font-semibold text-gray-800 dark:text-white">{activeFolder} ({filteredEmails.length})</h2>
                        </div>
                        {EmailList}
                    </div>
                    <div className="flex-1 flex flex-col">
                       {EmailContent}
                    </div>
                </div>

                {/* Mobile View */}
                 <div className="md:hidden w-full flex flex-col">
                    {mobileView === 'folders' && FolderList}
                    {mobileView === 'list' && (
                        <div className="flex flex-col h-full">
                            <div className="p-2 border-b border-gray-200 dark:border-gray-700 flex items-center">
                                <Button variant="ghost" size="sm" onClick={() => setMobileView('folders')}><ChevronLeftIcon className="w-5 h-5 mr-1" /> Folders</Button>
                                <h2 className="text-lg font-semibold text-gray-800 dark:text-white ml-4">{activeFolder}</h2>
                            </div>
                            {EmailList}
                        </div>
                    )}
                    {mobileView === 'content' && (
                        <div className="flex flex-col h-full">
                             <div className="p-2 border-b border-gray-200 dark:border-gray-700">
                                <Button variant="ghost" size="sm" onClick={() => setMobileView('list')}><ChevronLeftIcon className="w-5 h-5 mr-1" /> Back</Button>
                            </div>
                            {EmailContent}
                        </div>
                    )}
                </div>
            </div>
            <Modal isOpen={isComposeModalOpen} onClose={() => setComposeModalOpen(false)} title="New Message">
                <form onSubmit={handleSendEmail}>
                    <div className="p-6 space-y-4">
                        <div>
                            <Label htmlFor="to">To</Label>
                            <Input id="to" name="to" type="email" required value={composeTo} onChange={e => setComposeTo(e.target.value)} />
                        </div>
                        <div>
                            <Label htmlFor="subject">Subject</Label>
                            <Input id="subject" name="subject" required value={composeSubject} onChange={e => setComposeSubject(e.target.value)} />
                        </div>
                        <div>
                            <Label htmlFor="body">Message</Label>
                            <Textarea id="body" name="body" rows={8} required value={composeBody} onChange={e => setComposeBody(e.target.value)} />
                        </div>
                    </div>
                    <div className="bg-gray-50 px-6 py-3 flex justify-between items-center dark:bg-gray-800">
                        <div className="relative">
                             <Button type="button" variant="secondary" onClick={handleAiGenerateProposal} disabled={isAiGenerating}>
                                <SparklesIcon className={`w-4 h-4 mr-2 ${isAiGenerating ? 'animate-spin' : ''}`} />
                                {isAiGenerating ? 'Generating...' : 'AI Actions'}
                            </Button>
                        </div>
                        <div className="flex space-x-2">
                            <Button type="button" variant="secondary" onClick={() => setComposeModalOpen(false)}>Cancel</Button>
                            <Button type="submit"><SendIcon className="w-4 h-4 mr-2" />Send</Button>
                        </div>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default EmailsPage;