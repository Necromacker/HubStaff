import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config';

import { useAuth } from '../context/AuthContext';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { 
    Search,
    Plus,
    Bell,
    ChevronDown,
    Menu,
    LayoutDashboard,
    Users,
    FolderKanban,
    Package,
    Star
} from 'lucide-react';
import GithubLogo from './GithubLogo';
import '../styles/Layout.css';

const Layout = ({ children }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [employees, setEmployees] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);

    const fetchEmployees = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/employees`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setEmployees(data);
        } catch (error) {
            console.error('Error fetching employees');
        }
    };

    useEffect(() => {
        if (user?.role === 'admin') {
            fetchEmployees();
        }
    }, [user]);

    const filteredEmployees = employees.filter(emp => 
        emp.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const tabs = [
        { name: 'Overview', path: '/dashboard', icon: LayoutDashboard, role: ['admin', 'employee'] },
        { name: 'Employees', path: '/employees', icon: Users, count: employees.length, role: ['admin'] },
        { name: 'Attendance', path: '/attendance', icon: FolderKanban, role: ['admin', 'employee'] },
        { name: 'Leaves', path: '/leaves', icon: Package, role: ['admin', 'employee'] },
        { name: 'Stars', path: '#', icon: Star, role: ['admin', 'employee'] },
    ];

    const filteredTabs = tabs.filter(t => t.role.includes(user?.role));

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#0d1117', color: '#e6edf3' }}>
            {/* TOP HEADER BAR */}
            <header style={{
                backgroundColor: '#161b22',
                borderBottom: '1px solid #30363d',
                padding: '0 16px',
            }}>
                {/* Row 1 */}
                <div style={{
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'space-between', height: '48px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <button style={{ background: 'none', border: 'none', color: '#e6edf3', cursor: 'pointer', padding: '4px' }}>
                            <Menu style={{ width: '18px', height: '18px' }} />
                        </button>
                        <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center' }}>
                            <GithubLogo className="w-8 h-8" />
                        </Link>
                        <Link to="/dashboard" style={{
                            color: '#e6edf3', textDecoration: 'none',
                            fontWeight: 600, fontSize: '14px',
                        }}>
                            {user?.name || 'Necromacker'}
                        </Link>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ position: 'relative' }}>
                            <div style={{
                                display: 'flex', alignItems: 'center',
                                backgroundColor: '#0d1117', border: '1px solid #30363d',
                                borderRadius: '6px', padding: '0 8px', gap: '6px',
                                width: '240px', height: '28px'
                            }}>
                                <Search style={{ width: '14px', height: '14px', color: '#8b949e', flexShrink: 0 }} />
                                <input 
                                    type="text" 
                                    placeholder="Type / to search"
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                        setShowDropdown(true);
                                    }}
                                    onFocus={() => setShowDropdown(true)}
                                    onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                                    style={{ 
                                        backgroundColor: 'transparent', border: 'none', color: '#e6edf3', 
                                        fontSize: '13px', width: '100%', outline: 'none' 
                                    }} 
                                />
                            </div>
                            
                            {/* Search Dropdown */}
                            {showDropdown && searchTerm && user?.role === 'admin' && (
                                <div style={{
                                    position: 'absolute', top: '36px', left: 0, width: '100%',
                                    backgroundColor: '#161b22', border: '1px solid #30363d', borderRadius: '6px',
                                    boxShadow: '0 8px 24px rgba(1,4,9,0.8)', zIndex: 100, maxHeight: '300px', overflowY: 'auto'
                                }}>
                                    {filteredEmployees.length > 0 ? (
                                        filteredEmployees.map(emp => (
                                            <div 
                                                key={emp._id}
                                                onClick={() => {
                                                    navigate(`/employees/${emp._id}`);
                                                    setSearchTerm('');
                                                    setShowDropdown(false);
                                                }}
                                                style={{
                                                    padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #30363d',
                                                    display: 'flex', alignItems: 'center', gap: '8px'
                                                }}
                                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1f6feb'}
                                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                            >
                                                <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#21262d', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>
                                                    {emp.name.charAt(0)}
                                                </div>
                                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                    <span style={{ fontSize: '13px', color: '#e6edf3', fontWeight: 500 }}>{emp.name}</span>
                                                    <span style={{ fontSize: '11px', color: '#8b949e' }}>{emp.department}</span>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div style={{ padding: '12px', fontSize: '13px', color: '#8b949e', textAlign: 'center' }}>
                                            No employees found.
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div style={{ width: '1px', height: '20px', backgroundColor: '#30363d', margin: '0 4px' }}></div>
                        
                        <button onClick={handleLogout} style={{
                            fontSize: '11px', color: '#f85149', background: 'none',
                            border: '1px solid #30363d', borderRadius: '6px',
                            cursor: 'pointer', padding: '2px 8px'
                        }}>
                            Logout
                        </button>
                        <img 
                            src="https://avatars.githubusercontent.com/u/101881682?v=4" 
                            alt="Avatar" 
                            style={{
                                width: '20px', height: '20px', borderRadius: '50%',
                                border: '1px solid #30363d', cursor: 'pointer'
                            }}
                        />
                    </div>
                </div>

                {/* Row 2: Tabs */}
                <nav style={{
                    display: 'flex', alignItems: 'center', gap: '0',
                    overflowX: 'auto'
                }}>
                    {filteredTabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = location.pathname === tab.path;
                        return (
                            <Link
                                key={tab.name}
                                to={tab.path}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                    padding: '8px 16px', fontSize: '14px',
                                    color: isActive ? '#e6edf3' : '#8b949e',
                                    textDecoration: 'none', whiteSpace: 'nowrap',
                                    borderBottom: isActive ? '2px solid #fd8c73' : '2px solid transparent',
                                    fontWeight: isActive ? 600 : 400,
                                }}
                            >
                                <Icon style={{ width: '16px', height: '16px' }} />
                                {tab.name}
                                {tab.count > 0 && (
                                    <span style={{
                                        backgroundColor: '#30363d', color: '#e6edf3',
                                        padding: '0 6px', borderRadius: '10px',
                                        fontSize: '12px', lineHeight: '18px', fontWeight: 600
                                    }}>
                                        {tab.count}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </header>

            <main style={{ padding: '24px 32px', maxWidth: '1280px', margin: '0 auto' }}>
                {children}
            </main>
        </div>
    );
};

export default Layout;
