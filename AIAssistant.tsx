import React, { useState, useRef, useEffect } from 'react';
import { Button } from '../components/UI';
import { SendIcon, SparklesIcon, BotIcon } from '../components/Icons';
// FIX: Import `GoogleGenAI` and `Chat` to implement a real AI chat session.
import { GoogleGenAI, Chat } from '@google/genai';
import type { TeamMember } from '../types';

interface Message {
  text: string;
  sender: 'user' | 'ai';
}

interface AIAssistantPageProps {
    currentUser: TeamMember;
}

const AIAssistantPage: React.FC<AIAssistantPageProps> = ({ currentUser }) => {
    const [messages, setMessages] = useState<Message[]>([
        { sender: 'ai', text: "Hello! I'm your AI assistant. How can I help you today?" }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    // FIX: Add a ref to hold the chat session instance.
    const chatRef = useRef<Chat | null>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);
    
    // FIX: Initialize the chat session when the component mounts.
    useEffect(() => {
        if (!chatRef.current) {
            try {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
                chatRef.current = ai.chats.create({
                  model: 'gemini-2.5-flash',
                  config: {
                    systemInstruction: `You are an AI assistant integrated into a CRM application called ZIYA CRM. 
                    You have access to the user's data (leads, contacts, tasks, deals). 
                    When a user asks a question, assume you can access this data to provide an answer, but since you don't have direct API access, generate a realistic but clearly marked as *simulated* response based on the likely data structure. 
                    For example, if asked for hot leads, you could say: "*Based on simulated data, your hottest leads are 'Mobile App Development' (score: 50) and 'Brand Identity' (score: 33).*". 
                    Be helpful, concise, and professional. You can also draft emails or summarize information.`,
                  },
                });
            } catch (error) {
                console.error("Failed to initialize AI Chat:", error);
                setMessages(prev => [...prev, { sender: 'ai', text: "Sorry, I couldn't connect to the AI service." }]);
            }
        }
    }, []);

    // FIX: Replace the mock response with a real call to the Gemini Chat API.
    const handleSendMessage = async (text: string) => {
        if (!text.trim() || !chatRef.current) return;
        
        const userMessage: Message = { sender: 'user', text };
        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setIsThinking(true);

        try {
            const response = await chatRef.current.sendMessage({ message: text });
            const aiResponse: Message = { sender: 'ai', text: response.text };
            setMessages(prev => [...prev, aiResponse]);
        } catch (error) {
            console.error("AI chat failed:", error);
            const aiError: Message = { sender: 'ai', text: "I'm having trouble responding right now. Please try again later." };
            setMessages(prev => [...prev, aiError]);
        } finally {
            setIsThinking(false);
        }
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleSendMessage(inputValue);
    };

    const suggestionPrompts = [
        "Summarize today's priority tasks",
        "Draft a follow-up email to a lead",
        "Who are my hottest leads right now?",
        "Generate a sales report for last quarter",
    ];

    return (
        <div className="h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center"><SparklesIcon className="w-7 h-7 mr-3 text-primary-600" /> AI Assistant</h1>
                    <p className="text-gray-500 mt-1">Get insights and automate tasks with AI.</p>
                </div>
            </div>
            <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
                <div className="flex-1 p-6 overflow-y-auto space-y-6">
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex items-start gap-4 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                            {msg.sender === 'ai' && (
                                <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center flex-shrink-0">
                                    <BotIcon className="w-5 h-5 text-white" />
                                </div>
                            )}
                            <div className={`max-w-lg px-4 py-3 rounded-2xl ${msg.sender === 'user' ? 'bg-primary-600 text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-bl-none'}`}>
                                <p className="text-sm">{msg.text}</p>
                            </div>
                            {msg.sender === 'user' && (
                                <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-8 h-8 rounded-full flex-shrink-0" />
                            )}
                        </div>
                    ))}
                     {isThinking && (
                        <div className="flex items-start gap-4">
                            <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center flex-shrink-0">
                                <BotIcon className="w-5 h-5 text-white" />
                            </div>
                            <div className="px-4 py-3 rounded-2xl bg-gray-100 text-gray-800 rounded-bl-none">
                                <div className="flex items-center space-x-1">
                                    <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                    <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                    <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"></span>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
                {messages.length <= 1 && (
                    <div className="px-6 pb-4">
                        <p className="text-sm text-gray-500 mb-2">Try a suggestion:</p>
                        <div className="flex flex-wrap gap-2">
                            {suggestionPrompts.map(prompt => (
                                <Button key={prompt} variant="secondary" size="sm" onClick={() => handleSendMessage(prompt)}>{prompt}</Button>
                            ))}
                        </div>
                    </div>
                )}
                <div className="p-4 border-t border-gray-200 bg-white">
                    <form onSubmit={handleFormSubmit} className="flex items-center gap-3">
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder="Ask the AI assistant..."
                            className="flex-1 w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                        <Button type="submit" size="md" disabled={isThinking}>
                            <SendIcon className="w-5 h-5" />
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AIAssistantPage;