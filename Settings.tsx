import React, { useState, useEffect } from 'react';
import type { TeamMember } from '../types';
import { Card, Button, Input, Label } from '../components/UI';
import { SunIcon, MoonIcon, BellIcon, MailIcon } from '../components/Icons';

interface SettingsPageProps {
    currentUser: TeamMember;
    onUpdateUser: (user: TeamMember) => Promise<void>;
    teamMembers: TeamMember[];
}

const SettingsPage: React.FC<SettingsPageProps> = ({ currentUser, onUpdateUser, teamMembers }) => {
    const [name, setName] = useState(currentUser.name);
    const [email, setEmail] = useState(currentUser.email);
    const [avatar, setAvatar] = useState(currentUser.avatarUrl);
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
    const [emailError, setEmailError] = useState('');
    const [isSubmittingProfile, setIsSubmittingProfile] = useState(false);
    const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);
    
    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [theme]);

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatar(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setEmail(e.target.value);
        if (emailError) {
            setEmailError('');
        }
    };

    const handleProfileSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmittingProfile(true);

        const isEmailTaken = teamMembers.some(
            member => member.email.toLowerCase() === email.toLowerCase() && member.id !== currentUser.id
        );

        if (isEmailTaken) {
            setEmailError('This email is already in use by another team member.');
            setIsSubmittingProfile(false);
            return;
        }

        try {
            await onUpdateUser({
                ...currentUser,
                name,
                email,
                avatarUrl: avatar,
            });
            alert('Profile updated successfully!');
        } catch (error) {
            console.error("Failed to update profile", error);
            alert("Error: Could not update profile.");
        } finally {
            setIsSubmittingProfile(false);
        }
    };
    
    const handlePasswordSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmittingPassword(true);
        // SIMULATE API CALL
        await new Promise(resolve => setTimeout(resolve, 1000));
        setIsSubmittingPassword(false);
        alert('Password updated successfully! (Demo)');
    };

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>
                <p className="text-gray-500 mt-1 dark:text-gray-400">Manage your account and preferences.</p>
            </div>

            <Card className="dark:bg-gray-800 dark:border-gray-700">
                <form onSubmit={handleProfileSave}>
                    <div className="p-6">
                        <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Profile</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">This information will be displayed publicly.</p>
                        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div>
                                <Label htmlFor="name">Full Name</Label>
                                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                            </div>
                            <div>
                                <Label htmlFor="email">Email Address</Label>
                                <Input id="email" type="email" value={email} onChange={handleEmailChange} className="dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                                {emailError && <p className="text-red-500 text-xs mt-1">{emailError}</p>}
                            </div>
                            <div className="sm:col-span-2">
                                <Label>Avatar</Label>
                                <div className="mt-2 flex items-center space-x-4">
                                    <img src={avatar} alt="Avatar preview" className="w-12 h-12 rounded-full object-cover bg-gray-200" />
                                    <input type="file" id="avatar-upload" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                                    <Button type="button" variant="secondary" onClick={() => document.getElementById('avatar-upload')?.click()}>
                                        Change Photo
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gray-50 px-6 py-3 text-right dark:bg-gray-800/50">
                        <Button type="submit" disabled={isSubmittingProfile}>{isSubmittingProfile ? 'Saving...' : 'Save Changes'}</Button>
                    </div>
                </form>
            </Card>

            <Card className="dark:bg-gray-800 dark:border-gray-700">
                 <form onSubmit={handlePasswordSave}>
                    <div className="p-6">
                        <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Change Password</h2>
                        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                             <div>
                                <Label htmlFor="current_password">Current Password</Label>
                                <Input id="current_password" type="password" placeholder="••••••••" className="dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                            </div>
                            <div>
                                <Label htmlFor="new_password">New Password</Label>
                                <Input id="new_password" type="password" placeholder="••••••••" className="dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-gray-50 px-6 py-3 text-right dark:bg-gray-800/50">
                        <Button type="submit" disabled={isSubmittingPassword}>{isSubmittingPassword ? 'Updating...' : 'Update Password'}</Button>
                    </div>
                </form>
            </Card>
            
            <Card className="dark:bg-gray-800 dark:border-gray-700">
                <div className="p-6">
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Theme</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Choose how you want to experience ZIYA CRM.</p>
                    <div className="mt-4 flex space-x-2">
                        <button onClick={() => setTheme('light')} className={`flex-1 p-4 rounded-lg border-2 ${theme === 'light' ? 'border-primary-600' : 'border-gray-300 dark:border-gray-600'}`}>
                            <div className="flex items-center justify-center">
                                <SunIcon className="w-6 h-6 text-gray-700 dark:text-gray-300" />
                                <span className="ml-2 font-semibold text-gray-800 dark:text-white">Light</span>
                            </div>
                        </button>
                         <button onClick={() => setTheme('dark')} className={`flex-1 p-4 rounded-lg border-2 bg-gray-900 ${theme === 'dark' ? 'border-primary-600' : 'border-gray-600'}`}>
                            <div className="flex items-center justify-center">
                                <MoonIcon className="w-6 h-6 text-white" />
                                <span className="ml-2 font-semibold text-white">Dark</span>
                            </div>
                        </button>
                    </div>
                </div>
            </Card>

            <Card className="dark:bg-gray-800 dark:border-gray-700">
                <div className="p-6">
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Notifications</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Manage how you receive notifications.</p>
                     <div className="mt-4 space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <MailIcon className="w-5 h-5 text-gray-500 mr-3" />
                                <span className="text-gray-700 dark:text-gray-300">Email Notifications</span>
                            </div>
                            <label htmlFor="email_toggle" className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" value="" id="email_toggle" className="sr-only peer" defaultChecked />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
                            </label>
                        </div>
                        <div className="flex items-center justify-between">
                             <div className="flex items-center">
                                <BellIcon className="w-5 h-5 text-gray-500 mr-3" />
                                <span className="text-gray-700 dark:text-gray-300">Push Notifications</span>
                            </div>
                            <label htmlFor="push_toggle" className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" value="" id="push_toggle" className="sr-only peer" />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
                            </label>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default SettingsPage;
