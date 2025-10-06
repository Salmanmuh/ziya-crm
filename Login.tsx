import React, { useState } from 'react';
import { Button, Card, Input, Label } from '../components/UI';
import { BotIcon } from '../components/Icons';

interface LoginPageProps {
  onLogin: (email: string) => Promise<void>;
  onNavigate: (page: 'forgot' | 'signup') => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onNavigate }) => {
  const [email, setEmail] = useState('salman@webinoventix.com');
  const [password, setPassword] = useState('password');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) {
      setIsSubmitting(true);
      await onLogin(email);
      setIsSubmitting(false);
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
            <h2 className="text-2xl font-bold text-center text-gray-900 dark:text-white">Sign in to your account</h2>
            <form onSubmit={handleSubmit} className="mt-6 space-y-6">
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
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
            </div>
            
            <div className="flex items-center justify-between">
                <div className="text-sm">
                    <button type="button" onClick={() => onNavigate('forgot')} className="font-medium text-primary-600 hover:text-primary-500">
                        Forgot your password?
                    </button>
                </div>
            </div>

            <div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Signing in...' : 'Sign in'}
                </Button>
            </div>
            </form>
            <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
                Don't have an account?{' '}
                <button onClick={() => onNavigate('signup')} className="font-medium text-primary-600 hover:text-primary-500">
                    Sign up
                </button>
            </p>
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;
