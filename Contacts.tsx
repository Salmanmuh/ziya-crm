import React, { useState, useMemo, useRef } from 'react';
import type { Contact, ContactCategory } from '../types';
import { Button, Tag, Modal, Input, Label, Select, ActionDropdown } from '../components/UI';
import { PlusIcon, SortIcon, FilterIcon, MapPinIcon, MailIcon, PhoneIcon, LayoutGridIcon, ListIcon, SearchIcon } from '../components/Icons';

const categoryToTagColor = (category: ContactCategory): 'blue' | 'yellow' | 'green' => {
    switch (category) {
        case 'Employee': return 'blue';
        case 'Partner': return 'yellow';
        case 'Customer': return 'green';
        default: return 'blue';
    }
};

const ContactCard: React.FC<{ contact: Contact; onEdit: () => void; onDelete: () => void; }> = ({ contact, onEdit, onDelete }) => {
    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col space-y-4 hover:border-primary-500 hover:shadow-md transition-all dark:bg-gray-800 dark:border-gray-700 dark:hover:border-primary-500">
            <div className="flex items-start justify-between">
                <img src={contact.avatarUrl} alt={contact.name} className="w-10 h-10 rounded-full" />
                <ActionDropdown onEdit={onEdit} onDelete={onDelete} />
            </div>
            <div className="flex-grow">
                <h3 className="font-semibold text-gray-800 text-lg dark:text-white">{contact.name}</h3>
                <div className="space-y-1.5 mt-2 text-sm text-gray-500 dark:text-gray-400">
                    <span className="flex items-center">
                        <MapPinIcon className="w-4 h-4 mr-2" /> {contact.location}
                    </span>
                    <span className="flex items-center">
                        <MailIcon className="w-4 h-4 mr-2" /> {contact.email}
                    </span>
                    <span className="flex items-center">
                        <PhoneIcon className="w-4 h-4 mr-2" /> {contact.phone}
                    </span>
                </div>
            </div>
            <div className="flex items-center justify-between">
                <Tag color={categoryToTagColor(contact.category)}>{contact.category}</Tag>
                <div className="flex items-center space-x-2">
                    <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                        <PhoneIcon className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                    </button>
                     <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                        <MailIcon className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                    </button>
                </div>
            </div>
        </div>
    );
};

interface ContactsPageProps {
    contacts: Contact[];
    addContact: (contact: Omit<Contact, 'id'>) => Promise<void>;
    updateContact: (contact: Contact) => Promise<void>;
    deleteContact: (id: string) => Promise<void>;
}

const ContactsPage: React.FC<ContactsPageProps> = ({ contacts, addContact, updateContact, deleteContact }) => {
    const [view, setView] = useState<'grid' | 'list'>('grid');
    const [activeCategory, setActiveCategory] = useState<'All' | ContactCategory>('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingContact, setEditingContact] = useState<Contact | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | undefined>(undefined);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const avatarInputRef = useRef<HTMLInputElement>(null);
    
    const openModalForNew = () => {
        setEditingContact(null);
        setAvatarPreview(undefined);
        setIsModalOpen(true);
    };

    const openModalForEdit = (contact: Contact) => {
        setEditingContact(contact);
        setAvatarPreview(contact.avatarUrl);
        setIsModalOpen(true);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this contact?')) {
            deleteContact(id);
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

    const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        const formData = new FormData(e.currentTarget);
        const email = formData.get('email') as string;
        const contactData = {
            name: formData.get('name') as string,
            email: email,
            phone: formData.get('phone') as string,
            location: formData.get('location') as string,
            category: formData.get('category') as ContactCategory,
            avatarUrl: avatarPreview || `https://i.pravatar.cc/150?u=${email}`,
        };
        
        try {
            if (editingContact) {
                await updateContact({ ...editingContact, ...contactData });
            } else {
                await addContact(contactData);
            }
            setIsModalOpen(false);
        } catch (error) {
            console.error("Failed to save contact", error);
            alert("Error: Could not save contact.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const categories: ('All' | ContactCategory)[] = ['All', 'Employee', 'Partner', 'Customer'];

    const sortedContacts = useMemo(() => {
        return [...contacts].sort((a, b) => {
            if (sortOrder === 'asc') {
                return a.name.localeCompare(b.name);
            } else {
                return b.name.localeCompare(a.name);
            }
        });
    }, [contacts, sortOrder]);

    const filteredContacts = sortedContacts
        .filter(contact => activeCategory === 'All' || contact.category === activeCategory)
        .filter(contact =>
            contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            contact.email.toLowerCase().includes(searchTerm.toLowerCase())
        );

    const toggleSortOrder = () => {
        setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Contacts</h1>
                <div className="flex items-center space-x-2 flex-wrap gap-2">
                     <div className="relative flex-grow sm:flex-grow-0">
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search contacts..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 w-full sm:w-56 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        />
                    </div>
                    <Button variant="secondary" size="md" onClick={toggleSortOrder}>
                        <SortIcon className="w-4 h-4 mr-2" />
                        Sort By: Name
                    </Button>
                    <Button variant="secondary" size="md">
                        <FilterIcon className="w-4 h-4 mr-2" />
                        Filter
                    </Button>
                    <Button size="md" onClick={openModalForNew}>
                        <PlusIcon className="w-5 h-5 mr-2" />
                        Add Contact
                    </Button>
                </div>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="p-1 bg-gray-100 rounded-lg overflow-x-auto dark:bg-gray-800">
                    <div className="flex items-center space-x-2 whitespace-nowrap">
                        {categories.map(category => (
                            <button
                                key={category}
                                onClick={() => setActiveCategory(category)}
                                className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-colors ${
                                    activeCategory === category
                                        ? 'bg-white text-gray-800 shadow-sm dark:bg-gray-700 dark:text-white'
                                        : 'text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-600'
                                }`}
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex items-center p-1 bg-gray-200 rounded-lg self-start dark:bg-gray-700">
                    <button onClick={() => setView('grid')} className={`p-1.5 rounded-md ${view === 'grid' ? 'bg-white shadow-sm dark:bg-gray-600' : ''}`}>
                        <LayoutGridIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                    </button>
                    <button onClick={() => setView('list')} className={`p-1.5 rounded-md ${view === 'list' ? 'bg-white shadow-sm dark:bg-gray-600' : ''}`}>
                        <ListIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                    </button>
                </div>
            </div>
            
            {filteredContacts.length > 0 ? (
                view === 'grid' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {filteredContacts.map(contact => (
                            <ContactCard key={contact.id} contact={contact} onEdit={() => openModalForEdit(contact)} onDelete={() => handleDelete(contact.id)} />
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden dark:bg-gray-800 dark:border-gray-700">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="text-xs text-left text-gray-500 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 font-medium">Name</th>
                                        <th scope="col" className="px-6 py-3 font-medium">Contact Info</th>
                                        <th scope="col" className="px-6 py-3 font-medium">Category</th>
                                        <th scope="col" className="px-6 py-3 font-medium"><span className="sr-only">Actions</span></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {filteredContacts.map(contact => (
                                        <tr key={contact.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <img className="h-10 w-10 rounded-full" src={contact.avatarUrl} alt={contact.name} />
                                                    <div className="ml-4">
                                                        <div className="font-medium text-gray-900 dark:text-white">{contact.name}</div>
                                                        <div className="text-sm text-gray-500 dark:text-gray-400">{contact.location}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-900 dark:text-white">{contact.email}</div>
                                                <div className="text-sm text-gray-500 dark:text-gray-400">{contact.phone}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <Tag color={categoryToTagColor(contact.category)}>{contact.category}</Tag>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                 <ActionDropdown onEdit={() => openModalForEdit(contact)} onDelete={() => handleDelete(contact.id)} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )
            ) : (
                <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-lg dark:border-gray-700">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">No contacts found</h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Try adjusting your search or filter to find what you're looking for.
                    </p>
                </div>
            )}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingContact ? "Edit Contact" : "Add Contact"}>
                <form onSubmit={handleFormSubmit}>
                    <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="sm:col-span-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" name="name" defaultValue={editingContact?.name} required />
                        </div>
                        <div className="sm:col-span-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input id="email" name="email" type="email" defaultValue={editingContact?.email} required />
                        </div>
                        <div>
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input id="phone" name="phone" defaultValue={editingContact?.phone} />
                        </div>
                        <div>
                            <Label htmlFor="location">Location</Label>
                            <Input id="location" name="location" defaultValue={editingContact?.location} />
                        </div>
                         <div className="sm:col-span-2">
                           <Label htmlFor="category">Category</Label>
                           <Select id="category" name="category" defaultValue={editingContact?.category || 'Customer'}>
                                <option>Customer</option>
                                <option>Employee</option>
                                <option>Partner</option>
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
                    </div>
                    <div className="bg-gray-50 px-6 py-3 flex justify-end space-x-2 dark:bg-gray-800">
                        <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} disabled={isSubmitting}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save Contact'}</Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default ContactsPage;
