import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import { RefreshCw, Lock, KeySquare } from 'lucide-react';

const ResetPassword = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    
    const [formData, setFormData] = useState({
        newPassword: '',
        confirmNewPassword: ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);

        if (formData.newPassword !== formData.confirmNewPassword) {
            return setError("Passwords do not match");
        }

        try {
            setLoading(true);
            const res = await api.post('/auth/reset-password', {
                token: token,
                newPassword: formData.newPassword
            });
            setSuccessMessage(res.data.message);
            setTimeout(() => {
                navigate('/login');
            }, 2500);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to reset password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[90vh]">
            <div className="w-full max-w-md p-8 glass-panel animate-fade-in-up">
                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 rounded-full bg-[#1F2833] border-2 border-[#66FCF1] flex items-center justify-center mb-4 shadow-[0_0_15px_rgba(102,252,241,0.5)]">
                        <RefreshCw className="text-[#66FCF1] w-8 h-8" />
                    </div>
                    <h2 className="text-3xl font-bold text-white tracking-wide">Enter New Password</h2>
                    <p className="text-[#45A29E] mt-2 font-medium text-center">Set a new secure password</p>
                </div>

                {error && (
                    <div className="bg-red-500/20 border border-red-500/50 text-red-200 p-3 rounded mb-6 text-center text-sm">
                        {error}
                    </div>
                )}
                
                {successMessage && (
                    <div className="bg-green-500/20 border border-green-500/50 text-green-200 p-3 rounded mb-6 text-center text-sm">
                        {successMessage}. Redirecting to Login...
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {!token && (
                        <div className="bg-purple-500/20 border border-purple-500/50 text-purple-200 p-3 rounded mb-6 text-center text-sm">
                            Invalid or missing reset token! Please request a new link.
                        </div>
                    )}

                    <div className="relative">
                        <Lock className="absolute left-3 top-3.5 text-gray-500 w-5 h-5" />
                        <input
                            type="password"
                            name="newPassword"
                            required
                            placeholder="New Password"
                            className="glass-input pl-10"
                            value={formData.newPassword}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="relative">
                        <Lock className="absolute left-3 top-3.5 text-gray-500 w-5 h-5" />
                        <input
                            type="password"
                            name="confirmNewPassword"
                            required
                            placeholder="Confirm New Password"
                            className="glass-input pl-10"
                            value={formData.confirmNewPassword}
                            onChange={handleChange}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="primary-btn mt-6 font-bold"
                    >
                        {loading ? 'Resetting Password...' : 'Confirm Reset'}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-400 mt-8">
                    <Link to="/login" className="text-[#66FCF1] hover:text-white transition-colors">
                        Back to Login
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default ResetPassword;
