// import React, { useState } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import api from '../utils/api';
// import { Hexagon, Lock, Mail, Eye, EyeOff, Bitcoin } from 'lucide-react';

// const Login = () => {
//     const navigate = useNavigate();
//     const [formData, setFormData] = useState({
//         email: '',
//         password: '',
//     });

//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState(null);
//     const [showPassword, setShowPassword] = useState(false);

//     const handleChange = (e) => {
//         setFormData({ ...formData, [e.target.name]: e.target.value });
//     };

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         setError(null);

//         try {
//             setLoading(true);
//             const res = await api.post('/auth/login', formData);
//             localStorage.setItem('userInfo', JSON.stringify(res.data));
//             if (res.data.role === 'superadmin') {
//                 navigate('/superadmin/dashboard');
//             } else if (res.data.role === 'admin') {
//                 navigate('/admin/dashboard');
//             } else {
//                 navigate('/dashboard');
//             }
//         } catch (err) {
//             console.error('Login Error:', err);
//             setError(err.response?.data?.message || 'Invalid email or password');
//         } finally {
//             setLoading(false);
//         }
//     };

//     return (
//         <div className="min-h-screen flex items-center justify-center bg-brand-background relative overflow-hidden trading-grid font-sans py-10">
//             {/* Background elements */}
//             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-primary/10 rounded-full animate-purple-pulse pointer-events-none" />

//             {/* Floating Orbs */}
//             <div className="absolute top-[15%] left-[15%] w-32 h-32 bg-brand-primary/20 rounded-full blur-[40px] animate-float-around pointer-events-none" />
//             <div className="absolute bottom-[20%] right-[10%] w-48 h-48 bg-brand-secondary/15 rounded-full blur-[60px] animate-float-around pointer-events-none" style={{ animationDelay: '2s', animationDuration: '20s' }} />

//             <div className="w-full max-w-md m-4 pro-card p-8 z-10 animate-fade-in-up">
                
//                 <div className="flex flex-col items-center mb-10">
//                     <div className="w-16 h-16 rounded-2xl bg-brand-background border border-brand-border flex items-center justify-center mb-6 shadow-lg shadow-black/50 animate-soft-float">
//                         <Bitcoin className="text-brand-primary w-10 h-10" />
//                     </div>
                    
//                     <h2 className="text-3xl font-black text-white tracking-wide text-center">
//                         Welcome Back
//                     </h2>
//                     <p className="text-brand-subtext mt-2 font-medium text-center text-sm">
//                         Sign in to continue to Crystal Coin
//                     </p>
//                 </div>

//                 {error && (
//                     <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6 text-sm flex items-center">
//                         <span className="mr-2">⚠️</span> {error}
//                     </div>
//                 )}

//                 <form onSubmit={handleSubmit} className="space-y-6">
//                     <div className="relative group">
//                         <Mail className="absolute left-4 top-4 text-brand-subtext w-5 h-5 group-focus-within:text-brand-primary transition-colors" />
//                         <input
//                             type="email"
//                             name="email"
//                             required
//                             placeholder="Email Address"
//                             className="pro-input pl-12"
//                             value={formData.email}
//                             onChange={handleChange}
//                         />
//                     </div>

//                     <div className="space-y-3">
//                         <div className="relative group">
//                             <Lock className="absolute left-4 top-4 text-brand-subtext w-5 h-5 group-focus-within:text-brand-primary transition-colors" />
//                             <input
//                                 type={showPassword ? "text" : "password"}
//                                 name="password"
//                                 required
//                                 placeholder="Password"
//                                 className="pro-input pl-12 pr-12"
//                                 value={formData.password}
//                                 onChange={handleChange}
//                             />
//                             <button
//                                 type="button"
//                                 onClick={() => setShowPassword(!showPassword)}
//                                 className="absolute right-4 top-4 text-gray-500 hover:text-white transition-colors"
//                             >
//                                 {showPassword ? (
//                                     <EyeOff className="w-5 h-5" />
//                                 ) : (
//                                     <Eye className="w-5 h-5" />
//                                 )}
//                             </button>
//                         </div>
//                         <div className="flex justify-between items-center text-sm font-medium">
//                             <div className="flex items-center">
//                                 <input type="checkbox" className="mr-2 accent-brand-primary bg-brand-card border-brand-border rounded" />
//                                 <span className="text-brand-subtext">Remember me</span>
//                             </div>
//                             <Link to="/forgot-password" className="text-brand-primary hover:text-brand-primary/80 transition-colors hover:underline">
//                                 Forgot password?
//                             </Link>
//                         </div>
//                     </div>

//                     <button
//                         type="submit"
//                         disabled={loading}
//                         className="pro-btn mt-4"
//                     >
//                         {loading ? 'Authenticating...' : 'Sign In'}
//                     </button>
//                 </form>

//                 <p className="text-center text-sm text-brand-subtext mt-8">
//                     Don't have an account?{' '}
//                     <Link to="/register" className="font-bold text-white hover:text-brand-primary transition-colors">
//                         Create one setup
//                     </Link>
//                 </p>
//             </div>
//         </div>
//     );
// };

// export default Login;




import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Lock, Mail, Eye, EyeOff, Bitcoin, ArrowRight, Shield } from 'lucide-react';

const Login = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [focused, setFocused] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            setLoading(true);
            const res = await api.post('/auth/login', formData);
            localStorage.setItem('userInfo', JSON.stringify(res.data));
            if (res.data.role === 'superadmin') navigate('/superadmin/dashboard');
            else if (res.data.role === 'admin') navigate('/admin/dashboard');
            else navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid email or password');
        } finally {
            setLoading(false);
        }
    };

    const inputClass = (name) =>
        `w-full bg-brand-background/60 border rounded-xl px-4 py-3.5 pl-12 text-sm text-white placeholder-slate-600 font-medium transition-all duration-200 outline-none
        ${focused === name
            ? 'border-brand-primary/60 ring-2 ring-brand-primary/10'
            : 'border-brand-border hover:border-white/15'
        }`;

    return (
        <div className="min-h-screen flex items-center justify-center bg-brand-background relative overflow-hidden trading-grid font-sans py-10">

            {/* bg blobs */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-primary/10 rounded-full animate-purple-pulse pointer-events-none" />
            <div className="absolute top-[15%] left-[15%] w-32 h-32 bg-brand-primary/20 rounded-full blur-[40px] animate-float-around pointer-events-none" />
            <div className="absolute bottom-[20%] right-[10%] w-48 h-48 bg-brand-secondary/15 rounded-full blur-[60px] animate-float-around pointer-events-none" style={{ animationDelay: '2s', animationDuration: '20s' }} />

            <div className="w-full max-w-md mx-4 z-10 animate-fade-in-up">

                {/* ── Card ── */}
                <div className="pro-card p-8 relative overflow-hidden">

                    {/* card inner glow */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-px bg-gradient-to-r from-transparent via-brand-primary/40 to-transparent" />

                    {/* ── Logo + Title ── */}
                    <div className="flex flex-col items-center mb-8">
                        <div className="relative mb-5">
                            <div className="w-14 h-14 rounded-2xl bg-brand-background border border-brand-border flex items-center justify-center shadow-lg shadow-black/50 animate-soft-float">
                                <Bitcoin className="text-brand-primary w-7 h-7" />
                            </div>
                            {/* ring */}
                            <div className="absolute inset-0 rounded-2xl border border-brand-primary/20 scale-110 animate-pulse" />
                        </div>

                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mb-1">
                            Crystal Coin
                        </p>
                        <h2 className="text-2xl font-black text-white tracking-tight text-center">
                            Welcome Back
                        </h2>
                        <p className="text-slate-500 mt-1.5 text-xs font-medium text-center">
                            Sign in to continue to your dashboard
                        </p>
                    </div>

                    {/* ── Error ── */}
                    {error && (
                        <div className="bg-red-500/8 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl mb-5 text-xs font-bold flex items-center gap-2">
                            <Shield className="w-3.5 h-3.5 shrink-0" />
                            {error}
                        </div>
                    )}

                    {/* ── Form ── */}
                    <form onSubmit={handleSubmit} className="space-y-4">

                        {/* Email */}
                        <div className="space-y-1.5">
                            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest pl-1">
                                Email Address
                            </label>
                            <div className="relative group">
                                <Mail className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors duration-200 ${focused === 'email' ? 'text-brand-primary' : 'text-slate-600'}`} />
                                <input
                                    type="email"
                                    name="email"
                                    required
                                    placeholder="you@example.com"
                                    className={inputClass('email')}
                                    value={formData.email}
                                    onChange={handleChange}
                                    onFocus={() => setFocused('email')}
                                    onBlur={() => setFocused('')}
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div className="space-y-1.5">
                            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest pl-1">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors duration-200 ${focused === 'password' ? 'text-brand-primary' : 'text-slate-600'}`} />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    required
                                    placeholder="••••••••"
                                    className={inputClass('password') + ' pr-12'}
                                    value={formData.password}
                                    onChange={handleChange}
                                    onFocus={() => setFocused('password')}
                                    onBlur={() => setFocused('')}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-300 transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        {/* Remember + Forgot */}
                        <div className="flex items-center justify-between pt-1">
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <input
                                    type="checkbox"
                                    className="w-3.5 h-3.5 accent-brand-primary rounded bg-brand-card border-brand-border cursor-pointer"
                                />
                                <span className="text-[10px] font-bold text-slate-500 group-hover:text-slate-400 transition-colors">
                                    Remember me
                                </span>
                            </label>
                            <Link
                                to="/forgot-password"
                                className="text-[10px] font-black text-brand-primary/70 hover:text-brand-primary transition-colors uppercase tracking-wider"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="pro-btn mt-2 flex items-center justify-center gap-2 group"
                        >
                            {loading ? (
                                <>
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Authenticating...
                                </>
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* ── Footer ── */}
                    <div className="mt-6 pt-5 border-t border-white/5 text-center">
                        <p className="text-xs text-slate-500">
                            Don't have an account?{' '}
                            <Link to="/register" className="font-black text-white hover:text-brand-primary transition-colors">
                                Create one
                            </Link>
                        </p>
                    </div>
                </div>

                {/* below-card trust line */}
                <p className="text-center text-[9px] text-slate-700 font-bold uppercase tracking-widest mt-4">
                    Secured · Encrypted · Trusted
                </p>
            </div>
        </div>
    );
};

export default Login;