import React, { useState, useRef } from 'react';
import type { Deal } from '../types';
import { DealStage } from '../types';
import { Button, Modal, Input, Label, Select, ActionDropdown } from '../components/UI';
import { PlusIcon, LayoutGridIcon, ListIcon } from '../components/Icons';

const DealKanbanCard: React.FC<{ 
  deal: Deal;
  onEdit: () => void;
  onDelete: () => void;
}> = ({ deal, onEdit, onDelete }) => {
  return (
    <div className="bg-white p-4 mb-3 rounded-lg border border-gray-200 shadow-sm cursor-grab active:cursor-grabbing hover:border-primary-500 transition-all">
      <div className="flex justify-between items-start">
        <h4 className="font-semibold text-gray-800 text-sm flex-1 pr-2">{deal.title}</h4>
        <ActionDropdown onEdit={onEdit} onDelete={onDelete} />
      </div>
      <p className="text-xs text-gray-500 mt-1">{deal.contactName}</p>
      <div className="flex justify-between items-center mt-3">
        <span className="text-sm font-bold text-gray-800">
          ${deal.value.toLocaleString()}
        </span>
        <img
          src={deal.avatarUrl || `https://i.pravatar.cc/24?u=${deal.contactName}`}
          alt={deal.contactName}
          className="w-6 h-6 rounded-full"
          title={deal.contactName}
        />
      </div>
    </div>
  );
};

const KanbanColumn: React.FC<{ 
    title: DealStage; 
    deals: Deal[];
    isDraggingOver: boolean;
    onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
    onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
    onDragLeave: (e: React.DragEvent<HTMLDivElement>) => void;
    children: React.ReactNode;
}> = ({ title, deals, isDraggingOver, onDragOver, onDrop, onDragLeave, children }) => (
  <div 
    onDragOver={onDragOver}
    onDrop={onDrop}
    onDragLeave={onDragLeave}
    className={`w-80 bg-gray-100 rounded-xl p-3 flex-shrink-0 flex flex-col transition-colors duration-200 ${isDraggingOver ? 'bg-primary-100' : ''}`}
  >
    <div className="flex justify-between items-center mb-3 px-1">
      <h3 className="font-semibold text-gray-800">{title}</h3>
      <span className="text-sm font-semibold bg-white text-gray-600 border border-gray-200 rounded-full px-2.5 py-0.5">{deals.length}</span>
    </div>
    <div className="flex-1 overflow-y-auto -mr-2 pr-2">
      {children}
    </div>
  </div>
);

const DealsTableView: React.FC<{ deals: Deal[]; onEdit: (deal: Deal) => void; onDelete: (id: string) => void; }> = ({ deals, onEdit, onDelete }) => {
    return (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
             <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3">Deal Title</th>
                            <th scope="col" className="px-6 py-3">Contact</th>
                            <th scope="col" className="px-6 py-3">Deal Amount</th>
                            <th scope="col" className="px-6 py-3">Stage</th>
                            <th scope="col" className="px-6 py-3">Close Date</th>
                            <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        {deals.map((deal) => (
                            <tr key={deal.id} className="bg-white border-b hover:bg-gray-50">
                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{deal.title}</th>
                                <td className="px-6 py-4">{deal.contactName}</td>
                                <td className="px-6 py-4">${deal.value.toLocaleString()}</td>
                                <td className="px-6 py-4">{deal.stage}</td>
                                <td className="px-6 py-4">{new Date(deal.closeDate).toLocaleDateString()}</td>
                                <td className="px-6 py-4 text-right space-x-2">
                                    <Button variant="ghost" size="sm" onClick={() => onEdit(deal)}>Edit</Button>
                                    <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => onDelete(deal.id)}>Delete</Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

interface DealsPageProps {
    deals: Deal[];
    setDeals: React.Dispatch<React.SetStateAction<Deal[]>>;
}

const DealsPage: React.FC<DealsPageProps> = ({ deals, setDeals }) => {
    const [draggedDealId, setDraggedDealId] = useState<string | null>(null);
    const [dragOverColumn, setDragOverColumn] = useState<DealStage | null>(null);
    const [view, setView] = useState<'kanban' | 'table'>('kanban');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | undefined>(undefined);
    const avatarInputRef = useRef<HTMLInputElement>(null);

    const handleAddDeal = (deal: Omit<Deal, 'id'>) => {
        setDeals(prev => [...prev, { ...deal, id: Date.now().toString() }]);
    };
    
    const handleUpdateDeal = (updatedDeal: Deal) => {
        setDeals(prev => prev.map(deal => deal.id === updatedDeal.id ? updatedDeal : deal));
    };

    const handleDeleteDeal = (id: string) => {
        if (window.confirm('Are you sure you want to delete this deal?')) {
            setDeals(prev => prev.filter(deal => deal.id !== id));
        }
    };
    
    const openModalForNew = () => {
        setEditingDeal(null);
        setAvatarPreview(undefined);
        setIsModalOpen(true);
    };

    const openModalForEdit = (deal: Deal) => {
        setEditingDeal(deal);
        setAvatarPreview(deal.avatarUrl);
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
        const dealData = Object.fromEntries(formData.entries()) as Omit<Deal, 'id' | 'value' | 'avatarUrl'> & { value: string };
        const dataToSave = { 
            ...dealData, 
            value: Number(dealData.value),
            avatarUrl: avatarPreview || `https://i.pravatar.cc/150?u=${dealData.contactName}`
        };

        if (editingDeal) {
            handleUpdateDeal({ ...editingDeal, ...dataToSave });
        } else {
            handleAddDeal(dataToSave);
        }
        setIsModalOpen(false);
    };

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, dealId: string) => {
        e.dataTransfer.setData('dealId', dealId);
        setTimeout(() => setDraggedDealId(dealId), 0);
    };

    const handleDragEnd = () => {
        setDraggedDealId(null);
        setDragOverColumn(null);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>, stage: DealStage) => {
        e.preventDefault();
        if (dragOverColumn !== stage) setDragOverColumn(stage);
    };

    const handleDragLeave = () => setDragOverColumn(null);

    const handleDrop = (e: React.DragEvent<HTMLDivElement>, newStage: DealStage) => {
        e.preventDefault();
        const dealId = e.dataTransfer.getData('dealId');
        if (dealId) {
            setDeals(currentDeals =>
                currentDeals.map(deal =>
                    deal.id === dealId ? { ...deal, stage: newStage } : deal
                )
            );
        }
        handleDragEnd();
    };
    
  const columns = Object.values(DealStage);

  return (
    <div className="h-full flex flex-col">
       <div className="flex items-center justify-between mb-6">
            <div>
            <h1 className="text-3xl font-bold text-gray-900">Deals Pipeline</h1>
            <p className="text-gray-500 mt-1">Track and manage your sales deals through stages.</p>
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
                    Add Deal
                </Button>
            </div>
        </div>

        {view === 'kanban' ? (
            <div className="flex-1 flex space-x-4 overflow-x-auto pb-4">
                {columns.map(stage => (
                <KanbanColumn
                    key={stage}
                    title={stage}
                    deals={deals.filter(deal => deal.stage === stage)}
                    isDraggingOver={dragOverColumn === stage}
                    onDragOver={(e) => handleDragOver(e, stage)}
                    onDrop={(e) => handleDrop(e, stage)}
                    onDragLeave={handleDragLeave}
                >
                  {deals.filter(d => d.stage === stage).map(deal => (
                     <div
                        key={deal.id}
                        draggable="true"
                        onDragStart={(e) => handleDragStart(e, deal.id)}
                        onDragEnd={handleDragEnd}
                        className={draggedDealId === deal.id ? 'opacity-50 ring-2 ring-primary-500 rounded-lg' : ''}
                    >
                        <DealKanbanCard
                            deal={deal}
                            onEdit={() => openModalForEdit(deal)}
                            onDelete={() => handleDeleteDeal(deal.id)}
                        />
                     </div>
                  ))}
                </KanbanColumn>
                ))}
            </div>
        ) : (
            <DealsTableView deals={deals} onEdit={openModalForEdit} onDelete={handleDeleteDeal} />
        )}
         <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingDeal ? 'Edit Deal' : 'Add Deal'}>
            <form onSubmit={handleFormSubmit}>
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="sm:col-span-2">
                        <Label htmlFor="title">Deal Title</Label>
                        <Input id="title" name="title" defaultValue={editingDeal?.title} required/>
                    </div>
                    <div className="sm:col-span-2">
                        <Label htmlFor="contactName">Contact Name</Label>
                        <Input id="contactName" name="contactName" defaultValue={editingDeal?.contactName} required/>
                    </div>
                    <div>
                        <Label htmlFor="value">Deal Amount ($)</Label>
                        <Input id="value" name="value" type="number" defaultValue={editingDeal?.value} required/>
                    </div>
                    <div>
                        <Label htmlFor="stage">Stage</Label>
                        <Select id="stage" name="stage" defaultValue={editingDeal?.stage || DealStage.Prospecting}>
                            {Object.values(DealStage).map(s => <option key={s} value={s}>{s}</option>)}
                        </Select>
                    </div>
                    <div className="sm:col-span-2">
                        <Label htmlFor="closeDate">Expected Close Date</Label>
                        <Input id="closeDate" name="closeDate" type="date" defaultValue={editingDeal?.closeDate} required/>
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
                    <Button type="submit">Save Deal</Button>
                </div>
            </form>
        </Modal>
    </div>
  );
};

export default DealsPage;