import React, { useState, useRef } from 'react';
import type { TeamMember } from '../types';
import { TeamMemberStatus } from '../types';
import { Card, Button, Tag, Modal, Input, Label, Select, ActionDropdown } from '../components/UI';
import { PlusIcon, LayoutGridIcon, ListIcon, MailIcon, PhoneIcon } from '../components/Icons';

const getStatusColor = (status: TeamMemberStatus): 'green' | 'yellow' => {
    switch (status) {
        case TeamMemberStatus.Active: return 'green';
        case TeamMemberStatus.Invited: return 'yellow';
        default: return 'yellow';
    }
}

const TeamMemberCard: React.FC<{ member: TeamMember; onEdit: () => void; onDelete: () => void; }> = ({ member, onEdit, onDelete }) => {
    return (
        <Card className="p-4 flex flex-col text-center items-center">
            <div className="w-full flex justify-end">
                <ActionDropdown onEdit={onEdit} onDelete={onDelete} />
            </div>
            <img src={member.avatarUrl} alt={member.name} className="w-20 h-20 rounded-full -mt-6" />
            <h3 className="font-semibold text-gray-800 text-lg mt-3 dark:text-white">{member.name}</h3>
            <p className="text-sm text-primary-600">{member.role}</p>
            <p className="text-sm text-gray-500 mt-2 dark:text-gray-400">{member.email}</p>
            <div className="mt-4">
                <Tag color={getStatusColor(member.status)}>{member.status}</Tag>
            </div>
        </Card>
    );
};


interface TeamPageProps {
    teamMembers: TeamMember[];
    onAddMember: (member: Omit<TeamMember, 'id'>) => void;
    onUpdateMember: (member: TeamMember) => void;
    onDeleteMember: (id: string) => void;
}

const TeamPage: React.FC<TeamPageProps> = ({ teamMembers, onAddMember, onUpdateMember, onDeleteMember }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
    const [view, setView] = useState<'list' | 'grid'>('list');
    const [avatarPreview, setAvatarPreview] = useState<string | undefined>(undefined);
    const avatarInputRef = useRef<HTMLInputElement>(null);

    const openModalForNew = () => {
        setEditingMember(null);
        setAvatarPreview(undefined);
        setIsModalOpen(true);
    };

    const openModalForEdit = (member: TeamMember) => {
        setEditingMember(member);
        setAvatarPreview(member.avatarUrl);
        setIsModalOpen(true);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to remove this team member?')) {
            onDeleteMember(id);
        }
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
        const email = formData.get('email') as string;
        const memberData = {
            name: formData.get('name') as string,
            email: email,
            role: formData.get('role') as 'Admin' | 'Member',
            status: formData.get('status') as TeamMemberStatus || TeamMemberStatus.Invited,
            avatarUrl: avatarPreview || `https://i.pravatar.cc/150?u=${email}`,
        };

        if (editingMember) {
            onUpdateMember({ ...editingMember, ...memberData });
        } else {
            onAddMember(memberData);
        }
        setIsModalOpen(false);
    };


    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Team Management</h1>
                    <p className="text-gray-500 mt-1 dark:text-gray-400">Invite and manage your team members.</p>
                </div>
                 <div className="flex items-center space-x-2">
                    <div className="flex items-center p-1 bg-gray-200 rounded-lg dark:bg-gray-700">
                        <button onClick={() => setView('list')} className={`p-1.5 rounded-md ${view === 'list' ? 'bg-white shadow-sm dark:bg-gray-600' : ''}`}>
                            <ListIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                        </button>
                        <button onClick={() => setView('grid')} className={`p-1.5 rounded-md ${view === 'grid' ? 'bg-white shadow-sm dark:bg-gray-600' : ''}`}>
                            <LayoutGridIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                        </button>
                    </div>
                    <Button onClick={openModalForNew}>
                        <PlusIcon className="w-5 h-5 mr-2" />
                        Invite Member
                    </Button>
                </div>
            </div>

             {view === 'list' ? (
                <Card>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="text-left text-xs text-gray-500 uppercase tracking-wider bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                <tr>
                                    <th className="px-6 py-4 font-medium">Name</th>
                                    <th className="px-6 py-4 font-medium">Role</th>
                                    <th className="px-6 py-4 font-medium">Status</th>
                                    <th className="px-6 py-4 font-medium"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {teamMembers.map((member) => (
                                    <tr key={member.id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <img className="h-10 w-10 rounded-full" src={member.avatarUrl} alt={member.name} />
                                                <div className="ml-4">
                                                    <div className="font-medium text-gray-900 dark:text-white">{member.name}</div>
                                                    <div className="text-gray-500 dark:text-gray-400">{member.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-700 dark:text-gray-300">{member.role}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <Tag color={getStatusColor(member.status)}>{member.status}</Tag>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                            <ActionDropdown onEdit={() => openModalForEdit(member)} onDelete={() => handleDelete(member.id)} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
             ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {teamMembers.map(member => (
                        <TeamMemberCard key={member.id} member={member} onEdit={() => openModalForEdit(member)} onDelete={() => handleDelete(member.id)} />
                    ))}
                </div>
             )}


            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingMember ? 'Edit Team Member' : 'Invite Team Member'}>
                <form onSubmit={handleFormSubmit}>
                    <div className="p-6 space-y-4">
                         <div>
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" name="name" defaultValue={editingMember?.name} required />
                        </div>
                        <div>
                            <Label htmlFor="email">Email Address</Label>
                            <Input id="email" name="email" type="email" placeholder="name@company.com" defaultValue={editingMember?.email} required disabled={!!editingMember} />
                        </div>
                        <div>
                           <Label htmlFor="role">Role</Label>
                           <Select id="role" name="role" defaultValue={editingMember?.role || 'Member'}>
                                <option>Member</option>
                                <option>Admin</option>
                           </Select>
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
                         {editingMember && (
                             <div>
                               <Label htmlFor="status">Status</Label>
                               <Select id="status" name="status" defaultValue={editingMember?.status}>
                                    <option>{TeamMemberStatus.Active}</option>
                                    <option>{TeamMemberStatus.Invited}</option>
                               </Select>
                            </div>
                         )}
                    </div>
                    <div className="bg-gray-50 px-6 py-3 flex justify-end space-x-2 dark:bg-gray-800">
                        <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button type="submit">{editingMember ? 'Save Changes' : 'Send Invite'}</Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default TeamPage;