import React, { useState } from 'react';
import { Button, Card, Input, Label } from '../components/UI';
import { BotIcon } from '../components/Icons';

interface CreateAccountPageProps {
  onLogin: (email: string, name: string) => Promise<void>;
  onNavigate: (page: 'login') => void;
}

const CreateAccountPage: React.FC<CreateAccountPageProps> = ({ onLogin, onNavigate }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name && email && password) {
      setIsSubmitting(true);
      await onLogin(email, name);
      // isSubmitting will stay true as the app transitions to the logged-in state
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex flex-col justify-center items-center p-4">
        <div className="flex items-center mb-6">
            <BotIcon className="h-10 w-10 text-primary-600" />
            <span className="ml-3 text-3xl font-bold text-gray-800 dark:text-white">ZIYA CRM</span>
        </div>
      <Card className="w-full max-w-sm dark:bg-gray-800 dark:border-gray-700">
        <div className="p-6">
            <h2 className="text-2xl font-bold text-center text-gray-900 dark:text-white">Create a new account</h2>
            <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <div>
                <Label htmlFor="name" className="dark:text-gray-300">Full Name</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
            </div>
            <div>
                <Label htmlFor="email" className="dark:text-gray-300">Email address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
            </div>

            <div>
                <Label htmlFor="password" className="dark:text-gray-300">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
            </div>
            
            <div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating account...' : 'Create Account'}
                </Button>
            </div>
            </form>

            <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
                Already have an account?{' '}
                <button onClick={() => onNavigate('login')} className="font-medium text-primary-600 hover:text-primary-500">
                    Sign in
                </button>
            </p>
        </div>
      </Card>
    </div>
  );
};

export default CreateAccountPage;
