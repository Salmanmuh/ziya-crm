import React, { useState, useRef, useEffect } from 'react';
import type { Lead } from '../types';
import { Priority, TaskStatus } from '../types';
import { BotIcon, FlameIcon, MoreHorizontalIcon, EditIcon, Trash2Icon, XIcon } from './Icons';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-200 ${className}`}>
      {children}
    </div>
  );
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', size = 'md', className = '', ...props }) => {
  const baseClasses = 'inline-flex items-center justify-center rounded-md font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:pointer-events-none';
  
  const variantClasses = {
    primary: 'bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500',
    secondary: 'bg-white text-gray-900 border border-gray-300 hover:bg-gray-50 focus:ring-primary-500',
    ghost: 'hover:bg-gray-100 text-gray-700 focus:ring-gray-500',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };
  
  return (
    <button className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`} {...props}>
      {children}
    </button>
  );
};

interface TagProps {
  children: React.ReactNode;
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'gray';
}

export const Tag: React.FC<TagProps> = ({ children, color = 'gray' }) => {
    const colorClasses = {
        blue: 'bg-blue-100 text-blue-800',
        green: 'bg-green-100 text-green-800',
        yellow: 'bg-yellow-100 text-yellow-800',
        red: 'bg-red-100 text-red-800',
        gray: 'bg-gray-100 text-gray-800',
    };
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClasses[color]}`}>
            {children}
        </span>
    );
};

export const priorityToColor = (priority: Priority): 'red' | 'yellow' | 'green' => {
    switch (priority) {
        case Priority.High: return 'red';
        case Priority.Medium: return 'yellow';
        case Priority.Low: return 'green';
        default: return 'yellow';
    }
};

export const taskStatusToColor = (status: TaskStatus): 'green' | 'blue' | 'gray' => {
    switch (status) {
        case TaskStatus.Completed: return 'green';
        case TaskStatus.InProgress: return 'blue';
        case TaskStatus.Todo: return 'gray';
        default: return 'gray';
    }
};

export const LeadScore: React.FC<{ score: number }> = ({ score }) => {
  if (score === 0) return null;

  const scoreColor = score > 40 ? 'text-red-600' : score > 20 ? 'text-orange-500' : 'text-blue-500';
  const bgColor = score > 40 ? 'bg-red-100' : score > 20 ? 'bg-orange-100' : 'bg-blue-100';

  return (
    <div className={`flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${scoreColor} ${bgColor}`}>
      <FlameIcon className="w-3 h-3 mr-1" />
      {score}
    </div>
  );
};

interface DropdownProps {
    onEdit: () => void;
    onDelete: () => void;
}
  
export const ActionDropdown: React.FC<DropdownProps> = ({ onEdit, onDelete }) => {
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

    return (
        <div className="relative" ref={dropdownRef}>
            <button onClick={() => setIsOpen(!isOpen)} className="p-1 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-700">
                <MoreHorizontalIcon className="w-5 h-5" />
            </button>
            {isOpen && (
                <div className="absolute right-0 mt-1 w-32 bg-white rounded-md shadow-lg border border-gray-200 z-10">
                    <button onClick={() => { onEdit(); setIsOpen(false); }} className="w-full text-left flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">
                        <EditIcon className="w-4 h-4 mr-2" /> Edit
                    </button>
                    <button onClick={() => { onDelete(); setIsOpen(false); }} className="w-full text-left flex items-center px-3 py-2 text-sm text-red-600 hover:bg-red-50">
                        <Trash2Icon className="w-4 h-4 mr-2" /> Delete
                    </button>
                </div>
            )}
        </div>
    );
};

interface KanbanCardProps {
  lead: Lead;
  onEdit: () => void;
  onDelete: () => void;
}

export const KanbanCard: React.FC<KanbanCardProps> = ({ lead, onEdit, onDelete }) => {
  return (
    <div className="bg-white p-4 mb-3 rounded-lg border border-gray-200 shadow-sm cursor-pointer hover:border-primary-500 transition-colors">
      <div className="flex justify-between items-start">
        <h4 className="font-semibold text-gray-800 text-sm flex-1 pr-2">{lead.title}</h4>
        <ActionDropdown onEdit={onEdit} onDelete={onDelete} />
      </div>
      <p className="text-xs text-gray-500 mt-1">{lead.company}</p>
      <div className="flex justify-between items-center mt-3">
        <span className="text-sm font-bold text-gray-800">
          ${lead.value.toLocaleString()}
        </span>
        <div className="flex items-center space-x-2">
            {lead.score > 0 && <LeadScore score={lead.score} />}
            <img
            src={`https://i.pravatar.cc/24?u=${lead.contactName}`}
            alt={lead.contactName}
            className="w-6 h-6 rounded-full"
            title={lead.contactName}
            />
        </div>
      </div>
    </div>
  );
};

export const AIDraftButton: React.FC = () => {
    return (
        <Button 
            variant="secondary" 
            size="sm"
            onClick={() => alert('AI is drafting an email... (demo)')}
        >
            <BotIcon className="w-4 h-4 mr-2" />
            AI Draft Email
        </Button>
    )
}

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-full flex flex-col">
                <div className="flex justify-between items-center p-4 sm:p-5 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center">
                        <XIcon className="w-5 h-5" />
                        <span className="sr-only">Close modal</span>
                    </button>
                </div>
                <div className="overflow-y-auto">
                    {children}
                </div>
            </div>
        </div>
    );
};

export const Label: React.FC<React.LabelHTMLAttributes<HTMLLabelElement>> = ({ children, className, ...props }) => (
    <label className={`block text-sm font-medium text-gray-700 mb-1 ${className}`} {...props}>{children}</label>
);

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className, ...props }) => (
    <input className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${className}`} {...props} />
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({ className, children, ...props }) => (
    <select className={`block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${className}`} {...props}>
        {children}
    </select>
);

export const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ className, ...props }) => (
    <textarea rows={4} className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${className}`} {...props} />
);
