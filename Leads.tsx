import React, { useState, useRef } from 'react';
import type { Lead } from '../types';
import { LeadStage } from '../types';
import { KanbanCard, Button, LeadScore, Modal, Label, Input, Select } from '../components/UI';
import { PlusIcon, LayoutGridIcon, ListIcon } from '../components/Icons';

const KanbanColumn: React.FC<{ 
    title: LeadStage; 
    leads: Lead[];
    isDraggingOver: boolean;
    onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
    onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
    onDragLeave: (e: React.DragEvent<HTMLDivElement>) => void;
    children: React.ReactNode;
}> = ({ title, leads, isDraggingOver, onDragOver, onDrop, onDragLeave, children }) => (
  <div 
    onDragOver={onDragOver}
    onDrop={onDrop}
    onDragLeave={onDragLeave}
    className={`w-80 bg-gray-100 rounded-xl p-3 flex-shrink-0 flex flex-col transition-colors duration-200 ${isDraggingOver ? 'bg-primary-100' : ''}`}
    >
    <div className="flex justify-between items-center mb-3 px-1">
      <h3 className="font-semibold text-gray-800">{title}</h3>
      <span className="text-sm font-semibold bg-white text-gray-600 border border-gray-200 rounded-full px-2.5 py-0.5">{leads.length}</span>
    </div>
    <div className="flex-1 overflow-y-auto -mr-2 pr-2">
        {children}
    </div>
  </div>
);

const LeadsTableView: React.FC<{ leads: Lead[]; onEdit: (lead: Lead) => void; onDelete: (id: string) => void; }> = ({ leads, onEdit, onDelete }) => {
    return (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
             <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3">Lead Title</th>
                            <th scope="col" className="px-6 py-3">Company</th>
                            <th scope="col" className="px-6 py-3">Value</th>
                            <th scope="col" className="px-6 py-3">Score</th>
                            <th scope="col" className="px-6 py-3">Stage</th>
                            <th scope="col" className="px-6 py-3">Contact</th>
                            <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        {leads.map((lead) => (
                            <tr key={lead.id} className="bg-white border-b hover:bg-gray-50">
                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{lead.title}</th>
                                <td className="px-6 py-4">{lead.company}</td>
                                <td className="px-6 py-4">${lead.value.toLocaleString()}</td>
                                <td className="px-6 py-4">
                                    {lead.score > 0 ? <LeadScore score={lead.score} /> : <span className="text-gray-400">-</span>}
                                </td>
                                <td className="px-6 py-4">{lead.stage}</td>
                                <td className="px-6 py-4">{lead.contactName}</td>
                                <td className="px-6 py-4 text-right space-x-2">
                                    <Button variant="ghost" size="sm" onClick={() => onEdit(lead)}>Edit</Button>
                                    <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => onDelete(lead.id)}>Delete</Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

interface LeadsPageProps {
    leads: Lead[];
    setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
}

const LeadsPage: React.FC<LeadsPageProps> = ({ leads, setLeads }) => {
  const [view, setView] = useState<'kanban' | 'table'>('kanban');
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<LeadStage | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | undefined>(undefined);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAddLead = (lead: Omit<Lead, 'id'>) => {
    setLeads(prev => [...prev, { ...lead, id: Date.now().toString() }]);
  };

  const handleUpdateLead = (updatedLead: Lead) => {
    setLeads(prev => prev.map(lead => lead.id === updatedLead.id ? updatedLead : lead));
  };
  
  const handleDeleteLead = (id: string) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
        setLeads(prev => prev.filter(lead => lead.id !== id));
    }
  };

  const openModalForNew = () => {
    setEditingLead(null);
    setAvatarPreview(undefined);
    setIsModalOpen(true);
  };

  const openModalForEdit = (lead: Lead) => {
    setEditingLead(lead);
    setAvatarPreview(lead.avatarUrl);
    setIsModalOpen(true);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setAvatarPreview(event.target?.result as string);
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };
  
  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const leadData = Object.fromEntries(formData.entries()) as Omit<Lead, 'id' | 'value' | 'score' | 'avatarUrl'> & { value: string, score: string };
    
    const dataToSave = { 
        ...leadData, 
        value: Number(leadData.value), 
        score: Number(leadData.score),
        avatarUrl: avatarPreview || `https://i.pravatar.cc/150?u=${leadData.contactName}`
    };

    if (editingLead) {
        handleUpdateLead({ ...editingLead, ...dataToSave });
    } else {
        handleAddLead(dataToSave);
    }
    setIsModalOpen(false);
  };

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, leadId: string) => {
    e.dataTransfer.setData('leadId', leadId);
    setTimeout(() => setDraggedLeadId(leadId), 0);
  };
  const handleDragEnd = () => {
    setDraggedLeadId(null);
    setDragOverColumn(null);
  };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, stage: LeadStage) => {
    e.preventDefault();
    if (dragOverColumn !== stage) setDragOverColumn(stage);
  };
  const handleDragLeave = () => setDragOverColumn(null);
  const handleDrop = (e: React.DragEvent<HTMLDivElement>, newStage: LeadStage) => {
    e.preventDefault();
    const leadId = e.dataTransfer.getData('leadId');
    if (leadId) {
      setLeads(currentLeads =>
        currentLeads.map(lead =>
          lead.id === leadId ? { ...lead, stage: newStage } : lead
        )
      );
    }
    handleDragEnd();
  };

  const columns = Object.values(LeadStage);

  return (
    <div className="h-full flex flex-col">
       <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Leads Pipeline</h1>
          <p className="text-gray-500 mt-1">Visualize and track your sales opportunities.</p>
        </div>
        <div className="flex items-center space-x-2">
            <div className="flex items-center p-1 bg-gray-200 rounded-lg">
                <button onClick={() => setView('kanban')} className={`p-1.5 rounded-md ${view === 'kanban' ? 'bg-white shadow-sm' : ''}`}>
                    <LayoutGridIcon className="w-5 h-5 text-gray-600" />
                </button>
                <button onClick={() => setView('table')} className={`p-1.5 rounded-md ${view === 'table' ? 'bg-white shadow-sm' : ''}`}>
                    <ListIcon className="w-5 h-5 text-gray-600" />
                </button>
            </div>
            <Button onClick={openModalForNew}>
                <PlusIcon className="w-5 h-5 mr-2" />
                Add Lead
            </Button>
        </div>
      </div>

      {view === 'kanban' ? (
        <div className="flex-1 flex space-x-4 overflow-x-auto pb-4">
            {columns.map(stage => (
            <KanbanColumn
                key={stage}
                title={stage}
                leads={leads.filter(lead => lead.stage === stage)}
                isDraggingOver={dragOverColumn === stage}
                onDragOver={(e) => handleDragOver(e, stage)}
                onDrop={(e) => handleDrop(e, stage)}
                onDragLeave={handleDragLeave}
            >
                {leads.filter(lead => lead.stage === stage).map(lead => 
                    <div 
                        key={lead.id}
                        draggable="true"
                        onDragStart={(e) => handleDragStart(e, lead.id)}
                        onDragEnd={handleDragEnd}
                        className={draggedLeadId === lead.id ? 'opacity-50' : ''}
                    >
                        <KanbanCard 
                            lead={lead} 
                            onEdit={() => openModalForEdit(lead)} 
                            onDelete={() => handleDeleteLead(lead.id)}
                        />
                    </div>
                )}
            </KanbanColumn>
            ))}
        </div>
      ) : (
          <LeadsTableView leads={leads} onEdit={openModalForEdit} onDelete={handleDeleteLead} />
      )}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingLead ? 'Edit Lead' : 'Add Lead'}>
        <form onSubmit={handleFormSubmit}>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                 <div className="sm:col-span-2">
                    <Label htmlFor="title">Lead Title</Label>
                    <Input id="title" name="title" defaultValue={editingLead?.title} required/>
                </div>
                 <div className="sm:col-span-2">
                    <Label htmlFor="contactName">Contact Name</Label>
                    <Input id="contactName" name="contactName" defaultValue={editingLead?.contactName} required/>
                </div>
                 <div>
                    <Label htmlFor="company">Company</Label>
                    <Input id="company" name="company" defaultValue={editingLead?.company} required/>
                </div>
                <div>
                    <Label htmlFor="value">Value ($)</Label>
                    <Input id="value" name="value" type="number" defaultValue={editingLead?.value} required/>
                </div>
                <div>
                    <Label htmlFor="score">Score</Label>
                    <Input id="score" name="score" type="number" defaultValue={editingLead?.score || 0}/>
                </div>
                 <div>
                    <Label htmlFor="stage">Stage</Label>
                    <Select id="stage" name="stage" defaultValue={editingLead?.stage || LeadStage.New}>
                        {Object.values(LeadStage).map(s => <option key={s} value={s}>{s}</option>)}
                    </Select>
                </div>
                <div className="sm:col-span-2">
                    <Label htmlFor="closeDate">Expected Close Date</Label>
                    <Input id="closeDate" name="closeDate" type="date" defaultValue={editingLead?.closeDate} required/>
                </div>
                <div className="sm:col-span-2">
                    <Label>Avatar</Label>
                     <div className="mt-2 flex items-center space-x-4">
                        <img 
                            src={avatarPreview || `https://via.placeholder.com/150/f0f0f0/999999?text=Avatar`} 
                            alt="Avatar Preview" 
                            className="w-12 h-12 rounded-full object-cover bg-gray-200" 
                        />
                        <input 
                            type="file" 
                            ref={avatarInputRef} 
                            className="hidden" 
                            accept="image/*" 
                            onChange={handleAvatarChange} 
                        />
                        <Button type="button" variant="secondary" onClick={() => avatarInputRef.current?.click()}>
                            Upload Photo
                        </Button>
                    </div>
                </div>
            </div>
            <div className="bg-gray-50 px-6 py-3 flex justify-end space-x-2">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button type="submit">Save Lead</Button>
            </div>
        </form>
      </Modal>
    </div>
  );
};

export default LeadsPage;