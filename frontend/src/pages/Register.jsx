// import React, { useState } from 'react';
// import { Link, useNavigate, useSearchParams } from 'react-router-dom';
// import api from '../utils/api';
// import { Hexagon, Lock, Mail, Phone, User as UserIcon, Users, Eye, EyeOff, Bitcoin } from 'lucide-react';

// const Register = () => {
//     const navigate = useNavigate();
//     const [searchParams] = useSearchParams();
//     const [formData, setFormData] = useState({
//         name: '',
//         email: '',
//         phone: '',
//         password: '',
//         confirmPassword: '',
//         referredBy: searchParams.get('ref') || ''
//     });

//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState(null);
//     const [showPassword, setShowPassword] = useState(false);
//     const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//     // Update referredBy if searchParams changes (e.g. user navigates while page is open)
//     React.useEffect(() => {
//         const ref = searchParams.get('ref');
//         if (ref) {
//             setFormData(prev => ({ ...prev, referredBy: ref }));
//         }
//     }, [searchParams]);

//     const handleChange = (e) => {
//         setFormData({ ...formData, [e.target.name]: e.target.value });
//     };

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         setError(null);

//         if (formData.password !== formData.confirmPassword) {
//             return setError("Passwords do not match");
//         }

//         try {
//             setLoading(true);
//             const res = await api.post('/auth/register', formData);
//             localStorage.setItem('userInfo', JSON.stringify(res.data));
//             navigate('/dashboard'); // placeholder for future dashboard
//         } catch (err) {
//             setError(err.response?.data?.message || 'Registration failed');
//         } finally {
//             setLoading(false);
//         }
//     };

//     return (
//         <div className="min-h-screen flex items-center justify-center bg-brand-background relative overflow-hidden trading-grid py-10 font-sans">
//             {/* Background elements */}
//             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-primary/10 rounded-full animate-purple-pulse pointer-events-none" />
            
//             {/* Floating Orbs */}
//             <div className="absolute top-20 left-20 w-32 h-32 bg-brand-primary/20 rounded-full blur-[40px] animate-float-around pointer-events-none" />
//             <div className="absolute bottom-20 right-20 w-48 h-48 bg-brand-secondary/15 rounded-full blur-[60px] animate-float-around pointer-events-none" style={{ animationDelay: '2s', animationDuration: '20s' }} />
//             <div className="absolute top-40 right-40 w-24 h-24 bg-brand-accent/20 rounded-full blur-[30px] animate-soft-float pointer-events-none" style={{ animationDelay: '1s' }} />

//             <div className="w-full max-w-[650px] m-4 pro-card p-6 md:p-8 z-10 animate-fade-in-up">
                
//                 <div className="flex flex-col items-center mb-6">
//                     <div className="w-12 h-12 rounded-2xl bg-brand-background border border-brand-border flex items-center justify-center mb-4 shadow-lg shadow-black/50 animate-soft-float">
//                         <Bitcoin className="text-brand-primary w-8 h-8" />
//                     </div>
//                     <h2 className="text-2xl font-black text-white tracking-wide text-center">
//                         Create an Account
//                     </h2>
//                     <p className="text-brand-subtext mt-1 font-medium text-center text-sm">
//                         Register to start trading on Crystal Coin
//                     </p>
//                 </div>

//                 {error && (
//                     <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-xl mb-4 text-sm flex items-center">
//                         <span className="mr-2">⚠️</span> {error}
//                     </div>
//                 )}

//                 <form onSubmit={handleSubmit} className="space-y-4">
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                         <div className="relative group">
//                             <UserIcon className="absolute left-4 top-3.5 text-brand-subtext w-5 h-5 group-focus-within:text-brand-primary transition-colors" />
//                             <input
//                                 type="text"
//                                 name="name"
//                                 required
//                                 placeholder="Full Name"
//                                 className="pro-input pl-12"
//                                 value={formData.name}
//                                 onChange={handleChange}
//                             />
//                         </div>
                        
//                         <div className="relative group">
//                             <Phone className="absolute left-4 top-3.5 text-brand-subtext w-5 h-5 group-focus-within:text-brand-primary transition-colors" />
//                             <input
//                                 type="tel"
//                                 name="phone"
//                                 required
//                                 placeholder="Phone Number"
//                                 className="pro-input pl-12"
//                                 value={formData.phone}
//                                 onChange={handleChange}
//                             />
//                         </div>
//                     </div>

//                     <div className="relative group">
//                         <Mail className="absolute left-4 top-3.5 text-brand-subtext w-5 h-5 group-focus-within:text-brand-primary transition-colors" />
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

//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                         <div className="relative group">
//                             <Lock className="absolute left-4 top-3.5 text-brand-subtext w-5 h-5 group-focus-within:text-brand-primary transition-colors" />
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
//                                 className="absolute right-4 top-3.5 text-gray-500 hover:text-white transition-colors"
//                             >
//                                 {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
//                             </button>
//                         </div>

//                         <div className="relative group">
//                             <Lock className="absolute left-4 top-3.5 text-gray-500 w-5 h-5 group-focus-within:text-brand-primary transition-colors" />
//                             <input
//                                 type={showConfirmPassword ? "text" : "password"}
//                                 name="confirmPassword"
//                                 required
//                                 placeholder="Confirm Password"
//                                 className="pro-input pl-12 pr-12"
//                                 value={formData.confirmPassword}
//                                 onChange={handleChange}
//                             />
//                             <button
//                                 type="button"
//                                 onClick={() => setShowConfirmPassword(!showConfirmPassword)}
//                                 className="absolute right-4 top-3.5 text-gray-500 hover:text-white transition-colors"
//                             >
//                                 {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
//                             </button>
//                         </div>
//                     </div>

//                     <div className="relative group pt-2 mb-6">
//                         <Users className="absolute left-4 top-5 text-brand-subtext w-5 h-5 group-focus-within:text-brand-primary transition-colors" />
//                         <input
//                             type="text"
//                             name="referredBy"
//                             placeholder="Referral ID (Optional)"
//                             className="pro-input pl-12"
//                             value={formData.referredBy}
//                             onChange={handleChange}
//                         />
//                     </div>

//                     <button
//                         type="submit"
//                         disabled={loading}
//                         className="pro-btn"
//                     >
//                         {loading ? 'Creating account...' : 'Create Account'}
//                     </button>
//                 </form>

//                 <p className="text-center text-sm text-brand-subtext mt-6">
//                     Already have an account?{' '}
//                     <Link to="/login" className="font-bold text-white hover:text-brand-primary transition-colors">
//                         Log in
//                     </Link>
//                 </p>
//             </div>
//         </div>
//     );
// };

// export default Register;








import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import { Lock, Mail, Phone, User as UserIcon, Users, Eye, EyeOff, Bitcoin, ArrowRight, Shield, CheckCircle } from 'lucide-react';

const Register = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        referredBy: searchParams.get('ref') || ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [focused, setFocused] = useState('');

    React.useEffect(() => {
        const ref = searchParams.get('ref');
        if (ref) setFormData(prev => ({ ...prev, referredBy: ref }));
    }, [searchParams]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        if (formData.password !== formData.confirmPassword) {
            return setError('Passwords do not match');
        }
        try {
            setLoading(true);
            const res = await api.post('/auth/register', formData);
            localStorage.setItem('userInfo', JSON.stringify(res.data));
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    const inputClass = (name) =>
        `w-full bg-brand-background/60 border rounded-xl px-4 py-2.5 pl-10 text-[13px] text-white placeholder-slate-600 font-medium transition-all duration-200 outline-none
        ${focused === name
            ? 'border-brand-primary/60 ring-2 ring-brand-primary/10'
            : 'border-brand-border hover:border-white/15'
        }`;

    const Field = ({ name, type = 'text', placeholder, icon: Icon, required = true, rightSlot, label }) => (
        <div className="space-y-1.5">
            {label && (
                <label className="text-[13px] font-black uppercase tracking-wider text-slate-500 ml-1">
                    {label}
                </label>
            )}
            <div className="relative">
                <Icon className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 transition-colors duration-200 ${focused === name ? 'text-brand-primary' : 'text-slate-600'}`} />
                <input
                    type={type}
                    name={name}
                    required={required}
                    placeholder={placeholder}
                    className={inputClass(name) + (rightSlot ? ' pr-11' : '')}
                    value={formData[name]}
                    onChange={handleChange}
                    onFocus={() => setFocused(name)}
                    onBlur={() => setFocused('')}
                />
                {rightSlot}
            </div>
        </div>
    );

    const passwordStrength = (() => {
        const p = formData.password;
        if (!p) return null;
        if (p.length < 6) return { label: 'Weak', color: 'bg-red-500', w: 'w-1/4' };
        if (p.length < 10) return { label: 'Fair', color: 'bg-orange-400', w: 'w-2/4' };
        if (!/[!@#$%^&*]/.test(p)) return { label: 'Good', color: 'bg-brand-primary', w: 'w-3/4' };
        return { label: 'Strong', color: 'bg-brand-secondary', w: 'w-full' };
    })();

    return (
        <div className="min-h-screen flex items-center justify-center bg-brand-background relative overflow-hidden trading-grid py-10 font-sans">

            {/* bg blobs */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-primary/10 rounded-full animate-purple-pulse pointer-events-none" />
            <div className="absolute top-20 left-20 w-32 h-32 bg-brand-primary/20 rounded-full blur-[40px] animate-float-around pointer-events-none" />
            <div className="absolute bottom-20 right-20 w-48 h-48 bg-brand-secondary/15 rounded-full blur-[60px] animate-float-around pointer-events-none" style={{ animationDelay: '2s', animationDuration: '20s' }} />
            <div className="absolute top-40 right-40 w-24 h-24 bg-brand-accent/20 rounded-full blur-[30px] animate-soft-float pointer-events-none" style={{ animationDelay: '1s' }} />

            <div className="w-full max-w-[640px] mx-4 z-10 animate-fade-in-up">

                {/* ── Card ── */}
                <div className="pro-card p-5 md:p-6 relative overflow-hidden">

                    {/* top shimmer line */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-56 h-px bg-gradient-to-r from-transparent via-brand-primary/40 to-transparent" />

                    {/* ── Logo + Title ── */}
                    <div className="flex flex-col items-center mb-4">
                        <div className="relative mb-2.5">
                            <div className="w-10 h-10 rounded-2xl bg-brand-background border border-brand-border flex items-center justify-center shadow-lg shadow-black/50">
                                <Bitcoin className="text-brand-primary w-5 h-5" />
                            </div>
                        </div>
                        <h2 className="text-xl font-black text-white tracking-tight text-center">
                            Create Account
                        </h2>
                    </div>

                    {/* ── Error ── */}
                    {error && (
                        <div className="bg-red-500/8 border border-red-500/20 text-red-400 px-4 py-2 rounded-xl mb-4 text-[11px] font-bold flex items-center gap-2">
                            <Shield className="w-3 h-3 shrink-0" />
                            {error}
                        </div>
                    )}

                    {/* ── Form ── */}
                    <form onSubmit={handleSubmit} className="space-y-2.5">

                        {/* Row 1 — Name + Phone */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                            <Field name="name" label="Full Name" placeholder="Enter your full name" icon={UserIcon} />
                            <Field name="phone" label="Phone Number" type="tel" placeholder="Enter phone number" icon={Phone} />
                        </div>

                        {/* Email */}
                        <Field name="email" label="Email Address" type="email" placeholder="Enter your email" icon={Mail} />

                        {/* Row 2 — Password + Confirm */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                            {/* Password with strength */}
                            <div className="space-y-1.5">
                                <label className="text-[13px] font-black uppercase tracking-wider text-slate-500 ml-1">
                                    Password
                                </label>
                                <div className="relative">
                                    <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 transition-colors ${focused === 'password' ? 'text-brand-primary' : 'text-slate-600'}`} />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        required
                                        placeholder="Create password"
                                        className={inputClass('password') + ' pr-11'}
                                        value={formData.password}
                                        onChange={handleChange}
                                        onFocus={() => setFocused('password')}
                                        onBlur={() => setFocused('')}
                                    />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-300 transition-colors">
                                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                    </button>
                                </div>
                                {/* strength bar */}
                                {passwordStrength && (
                                    <div className="flex items-center gap-2 px-1">
                                        <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                                            <div className={`h-full rounded-full transition-all duration-300 ${passwordStrength.color} ${passwordStrength.w}`} />
                                        </div>
                                        <span className={`text-[9px] font-black uppercase tracking-wider ${
                                            passwordStrength.label === 'Weak' ? 'text-red-400' :
                                            passwordStrength.label === 'Fair' ? 'text-orange-400' :
                                            passwordStrength.label === 'Good' ? 'text-brand-primary' : 'text-brand-secondary'
                                        }`}>{passwordStrength.label}</span>
                                    </div>
                                )}
                            </div>

                            {/* Confirm Password */}
                            <div className="space-y-1.5">
                                <label className="text-[13px] font-black uppercase tracking-wider text-slate-500 ml-1">
                                    Confirm Password
                                </label>
                                <div className="relative">
                                    <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 transition-colors ${focused === 'confirmPassword' ? 'text-brand-primary' : 'text-slate-600'}`} />
                                    <input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        name="confirmPassword"
                                        required
                                        placeholder="Repeat password"
                                        className={inputClass('confirmPassword') + ' pr-11'}
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        onFocus={() => setFocused('confirmPassword')}
                                        onBlur={() => setFocused('')}
                                    />
                                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-300 transition-colors">
                                        {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                    </button>
                                </div>
                                {/* match indicator */}
                                {formData.confirmPassword && (
                                    <div className={`flex items-center gap-1.5 px-1 text-[9px] font-black uppercase tracking-wider ${
                                        formData.password === formData.confirmPassword ? 'text-brand-secondary' : 'text-red-400'
                                    }`}>
                                        <CheckCircle className="w-3 h-3" />
                                        {formData.password === formData.confirmPassword ? 'Passwords match' : 'No match'}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Referral */}
                        <div className="space-y-1.5">
                            <label className="text-[13px] font-black uppercase tracking-wider text-slate-500 ml-1">
                                Referral Code
                            </label>
                            <div className="relative">
                                <Users className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 transition-colors ${focused === 'referredBy' ? 'text-brand-primary' : 'text-slate-600'}`} />
                                <input
                                    type="text"
                                    name="referredBy"
                                    placeholder="Enter referral code (optional)"
                                    className={inputClass('referredBy')}
                                    value={formData.referredBy}
                                    onChange={handleChange}
                                    onFocus={() => setFocused('referredBy')}
                                    onBlur={() => setFocused('')}
                                />
                                {formData.referredBy && (
                                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                                        <CheckCircle className="w-3.5 h-3.5 text-brand-secondary" />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="pro-btn mt-1 flex items-center justify-center gap-2 group"
                        >
                            {loading ? (
                                <>
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Creating account...
                                </>
                            ) : (
                                <>
                                    Create Account
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Footer */}
                    <div className="mt-4 pt-3.5 border-t border-white/5 text-center">
                        <p className="text-xs text-slate-500">
                            Already have an account?{' '}
                            <Link to="/login" className="font-black text-white hover:text-brand-primary transition-colors">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>

                <p className="text-center text-[9px] text-slate-700 font-bold uppercase tracking-widest mt-3">
                    Secured · Encrypted · Trusted
                </p>
            </div>
        </div>
    );
};

export default Register;