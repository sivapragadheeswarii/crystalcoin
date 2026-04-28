import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { KeyRound, Mail } from 'lucide-react';

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setMessage(null);

        try {
            setLoading(true);
            const res = await api.post('/auth/forgot-password', { email });
            setMessage(res.data.message);
            // Optionally auto-redirect to reset-password with email prefilled in state
            setTimeout(() => {
                navigate('/reset-password', { state: { email } });
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to request OTP');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[90vh]">
            <div className="w-full max-w-md p-8 glass-panel animate-fade-in-up">
                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 rounded-full bg-[#1F2833] border-2 border-[#66FCF1] flex items-center justify-center mb-4 shadow-[0_0_15px_rgba(102,252,241,0.5)]">
                        <KeyRound className="text-[#66FCF1] w-8 h-8" />
                    </div>
                    <h2 className="text-3xl font-bold text-white tracking-wide">Recover Account</h2>
                    <p className="text-[#45A29E] mt-2 font-medium text-center">We will send a reset password link to your email</p>
                </div>

                {error && (
                    <div className="bg-red-500/20 border border-red-500/50 text-red-200 p-3 rounded mb-6 text-center text-sm">
                        {error}
                    </div>
                )}
                
                {message && (
                    <div className="bg-green-500/20 border border-green-500/50 text-green-200 p-3 rounded mb-6 text-center text-sm">
                        {message} Redirecting...
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="relative">
                        <Mail className="absolute left-3 top-3.5 text-gray-500 w-5 h-5" />
                        <input
                            type="email"
                            required
                            placeholder="Enter your Email Address"
                            className="glass-input pl-10"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="primary-btn mt-6 font-bold"
                    >
                        {loading ? 'Sending Request...' : 'Send Reset Link'}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-400 mt-8">
                    Remember your password?{' '}
                    <Link to="/login" className="text-[#66FCF1] hover:text-white transition-colors">
                        Back to Login
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default ForgotPassword;
