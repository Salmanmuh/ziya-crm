import React, { useState } from 'react';
import { Button, Card, Input, Label } from '../components/UI';
import { BotIcon } from '../components/Icons';

interface ForgotPasswordPageProps {
  onNavigate: (page: 'login') => void;
}

const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would trigger a password reset email.
    console.log('Password reset requested for:', email);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex flex-col justify-center items-center p-4">
        <div className="flex items-center mb-6">
            <BotIcon className="h-10 w-10 text-primary-600" />
            <span className="ml-3 text-3xl font-bold text-gray-800 dark:text-white">ZIYA CRM</span>
        </div>
      <Card className="w-full max-w-sm dark:bg-gray-800 dark:border-gray-700">
        <div className="p-6">
            {!submitted ? (
              <>
                <h2 className="text-2xl font-bold text-center text-gray-900 dark:text-white">Reset your password</h2>
                <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">Enter your email and we'll send you a link to get back into your account.</p>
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
                      <Button type="submit" className="w-full">
                        Send Reset Link
                      </Button>
                  </div>
                </form>
              </>
            ) : (
              <div className="text-center">
                 <h2 className="text-2xl font-bold text-center text-gray-900 dark:text-white">Check your email</h2>
                 <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    We've sent a password reset link to <strong className="font-semibold text-gray-800 dark:text-gray-200">{email}</strong>. Please check your inbox and follow the instructions.
                 </p>
              </div>
            )}
            <div className="mt-6 text-center">
                <button onClick={() => onNavigate('login')} className="font-medium text-sm text-primary-600 hover:text-primary-500">
                    Back to Sign in
                </button>
            </div>
        </div>
      </Card>
    </div>
  );
};

export default ForgotPasswordPage;
