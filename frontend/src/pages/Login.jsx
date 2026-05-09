import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import GithubLogo from '../components/GithubLogo';
import '../styles/Login.css';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const result = await login(email, password);
        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.message);
        }
        setIsLoading(false);
    };

    return (
        <div className="login-page">
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="login-header"
                style={{ textAlign: 'center' }}
            >
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
                    <GithubLogo className="w-12 h-12 text-[#f0f6fc]" />
                </div>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 300, color: '#f0f6fc' }}>Sign in to EMS Portal</h1>
            </motion.div>

            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="login-box"
            >
                <form onSubmit={handleSubmit}>
                    {error && (
                        <div style={{
                            backgroundColor: 'rgba(248,81,73,0.1)',
                            border: '1px solid rgba(248,81,73,0.4)',
                            color: '#f85149',
                            padding: '12px',
                            borderRadius: '6px',
                            fontSize: '12px',
                            marginBottom: '16px'
                        }}>
                            {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label>Username or email address</label>
                        <input
                            type="email"
                            className="form-input"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                            <label style={{ marginBottom: 0 }}>Password</label>
                            <a href="#" style={{ fontSize: '12px', color: '#1f6feb', textDecoration: 'none' }}>Forgot password?</a>
                        </div>
                        <input
                            type="password"
                            className="form-input"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" disabled={isLoading} className="login-btn">
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" style={{ margin: '0 auto' }} /> : 'Sign in'}
                    </button>
                </form>
            </motion.div>

            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                style={{
                    marginTop: '16px',
                    border: '1px solid #30363d',
                    borderRadius: '6px',
                    padding: '16px 40px',
                    fontSize: '14px',
                    width: '308px',
                    margin: '16px auto 0',
                    textAlign: 'center'
                }}
            >
                <p style={{ color: '#e6edf3' }}>
                    New to EMS? <a href="#" style={{ color: '#1f6feb', textDecoration: 'none' }}>Contact Admin</a>.
                </p>
            </motion.div>

            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                style={{
                    marginTop: '16px',
                    border: '1px solid #30363d',
                    borderRadius: '6px',
                    padding: '16px 24px',
                    fontSize: '13px',
                    color: '#8b949e',
                    backgroundColor: '#161b22',
                    width: '308px',
                    margin: '16px auto 0'
                }}
            >
                <p style={{ fontWeight: 600, color: '#e6edf3', marginBottom: '12px', textAlign: 'center' }}>Demo Credentials</p>
                <div style={{ marginBottom: '12px', padding: '8px', backgroundColor: '#0d1117', borderRadius: '4px', border: '1px solid #30363d' }}>
                    <span style={{ color: '#2ea043', fontWeight: 600 }}>Admin Login</span><br/>
                    <span style={{ userSelect: 'all' }}>admin@ems.com</span><br/>
                    <span style={{ userSelect: 'all' }}>adminpassword</span>
                </div>
                <div style={{ padding: '8px', backgroundColor: '#0d1117', borderRadius: '4px', border: '1px solid #30363d' }}>
                    <span style={{ color: '#1f6feb', fontWeight: 600 }}>Employee Login</span><br/>
                    <span style={{ userSelect: 'all' }}>aarav@company.com</span><br/>
                    <span style={{ userSelect: 'all' }}>password123</span>
                </div>
            </motion.div>

            <div style={{ marginTop: '32px', fontSize: '12px', color: '#8b949e', display: 'flex', gap: '16px' }}>
                <span>Terms</span>
                <span>Privacy</span>
                <span>Security</span>
                <span style={{ color: '#e6edf3' }}>Contact EMS</span>
            </div>
        </div>
    );
};

export default Login;
