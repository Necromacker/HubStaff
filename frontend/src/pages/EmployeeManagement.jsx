import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
    Star,
    Search,
    X,
    Loader2,
    ChevronDown,
    BookMarked
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import '../styles/EmployeeManagement.css';
import '../styles/Login.css';

const EmployeeManagement = () => {
    const { user: currentUser } = useAuth();
    const navigate = useNavigate();
    const [employees, setEmployees] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentEmployee, setCurrentEmployee] = useState(null);
    const [filterDept, setFilterDept] = useState('All');
    const [sortBy, setSortBy] = useState('Latest');
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', department: '', designation: ''
    });

    useEffect(() => { fetchEmployees(); }, []);

    const fetchEmployees = async () => {
        try {
            const { data } = await axios.get('http://127.0.0.1:5000/api/employees', {
                headers: { Authorization: `Bearer ${currentUser.token}` }
            });
            setEmployees(data);
        } catch (error) {
            console.error('Error fetching employees', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleOpenModal = (employee = null) => {
        if (employee) {
            setCurrentEmployee(employee);
            setFormData({ name: employee.name, email: employee.email, password: '', department: employee.department, designation: employee.designation });
        } else {
            setCurrentEmployee(null);
            setFormData({ name: '', email: '', password: '', department: '', designation: '' });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (currentEmployee) {
                await axios.put(`http://127.0.0.1:5000/api/employees/${currentEmployee._id}`, formData, {
                    headers: { Authorization: `Bearer ${currentUser.token}` }
                });
            } else {
                await axios.post('http://127.0.0.1:5000/api/employees', formData, {
                    headers: { Authorization: `Bearer ${currentUser.token}` }
                });
            }
            fetchEmployees();
            setIsModalOpen(false);
        } catch (error) {
            alert(error.response?.data?.message || 'Operation failed');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to remove this employee?')) {
            try {
                await axios.delete(`http://127.0.0.1:5000/api/employees/${id}`, {
                    headers: { Authorization: `Bearer ${currentUser.token}` }
                });
                fetchEmployees();
            } catch (error) { alert('Failed'); }
        }
    };

    // Get unique departments for filter
    const departments = ['All', ...new Set(employees.map(e => e.department))];

    // Designation color map
    const getDesignationColor = (designation) => {
        const colors = {
            'Developer': '#f1e05a',
            'Designer': '#e34c26',
            'Manager': '#3178c6',
            'Analyst': '#2ea043',
            'Engineer': '#8250df',
            'Administrator': '#fd8c73',
        };
        // Find a partial match or return default
        const match = Object.keys(colors).find(k => designation?.toLowerCase().includes(k.toLowerCase()));
        return match ? colors[match] : '#8b949e';
    };

    // Time ago helper
    const timeAgo = (dateStr) => {
        const now = new Date();
        const date = new Date(dateStr);
        const diff = now - date;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        if (days === 0) return 'Joined today';
        if (days === 1) return 'Joined yesterday';
        if (days < 7) return `Joined ${days} days ago`;
        if (days < 30) return `Joined ${Math.floor(days / 7)} weeks ago`;
        if (days < 365) return `Joined ${Math.floor(days / 30)} months ago`;
        return `Joined ${Math.floor(days / 365)} years ago`;
    };

    // Filter and sort
    let filteredEmployees = employees.filter(emp => {
        const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.department.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDept = filterDept === 'All' || emp.department === filterDept;
        return matchesSearch && matchesDept;
    });

    if (sortBy === 'Name') {
        filteredEmployees.sort((a, b) => a.name.localeCompare(b.name));
    } else {
        filteredEmployees.sort((a, b) => new Date(b.joiningDate) - new Date(a.joiningDate));
    }

    return (
        <div style={{ color: '#e6edf3' }}>
            {/* Search + Filters + New button row */}
            <div style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                marginBottom: '16px', flexWrap: 'wrap'
            }}>
                {/* Search */}
                <div style={{
                    flex: 1, minWidth: '200px', position: 'relative'
                }}>
                    <input
                        type="text"
                        placeholder="Find an employee..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="form-input"
                        style={{ paddingLeft: '12px', fontSize: '14px' }}
                    />
                </div>

                {/* Type filter */}
                <div style={{ position: 'relative' }}>
                    <select
                        value={filterDept}
                        onChange={(e) => setFilterDept(e.target.value)}
                        style={{
                            backgroundColor: '#21262d', color: '#c9d1d9',
                            padding: '5px 28px 5px 12px', borderRadius: '6px',
                            border: '1px solid #30363d', fontSize: '14px',
                            cursor: 'pointer', appearance: 'none',
                            backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 12 12\'%3E%3Cpath fill=\'%238b949e\' d=\'M6 8.825a.5.5 0 01-.354-.146l-3.5-3.5a.5.5 0 01.708-.708L6 7.618l3.146-3.147a.5.5 0 01.708.708l-3.5 3.5A.5.5 0 016 8.825z\'/%3E%3C/svg%3E")',
                            backgroundRepeat: 'no-repeat',
                            backgroundPosition: 'right 8px center'
                        }}
                    >
                        {departments.map(d => (
                            <option key={d} value={d}>{d === 'All' ? 'Department' : d}</option>
                        ))}
                    </select>
                </div>

                {/* Sort */}
                <div>
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        style={{
                            backgroundColor: '#21262d', color: '#c9d1d9',
                            padding: '5px 28px 5px 12px', borderRadius: '6px',
                            border: '1px solid #30363d', fontSize: '14px',
                            cursor: 'pointer', appearance: 'none',
                            backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 12 12\'%3E%3Cpath fill=\'%238b949e\' d=\'M6 8.825a.5.5 0 01-.354-.146l-3.5-3.5a.5.5 0 01.708-.708L6 7.618l3.146-3.147a.5.5 0 01.708.708l-3.5 3.5A.5.5 0 016 8.825z\'/%3E%3C/svg%3E")',
                            backgroundRepeat: 'no-repeat',
                            backgroundPosition: 'right 8px center'
                        }}
                    >
                        <option value="Latest">Sort ↓</option>
                        <option value="Name">Name</option>
                    </select>
                </div>

                {/* New button */}
                <button
                    onClick={() => handleOpenModal()}
                    style={{
                        backgroundColor: '#238636', color: 'white',
                        padding: '5px 16px', borderRadius: '6px',
                        fontSize: '14px', fontWeight: 500,
                        border: '1px solid rgba(240,246,252,0.1)',
                        cursor: 'pointer', display: 'flex',
                        alignItems: 'center', gap: '6px'
                    }}
                >
                    <BookMarked style={{ width: '16px', height: '16px' }} />
                    New
                </button>
            </div>

            {/* Employee List */}
            <div style={{ borderTop: '1px solid #30363d' }}>
                {isLoading ? (
                    <div style={{ textAlign: 'center', padding: '48px', color: '#8b949e' }}>
                        <Loader2 className="w-6 h-6 animate-spin" style={{ margin: '0 auto' }} />
                    </div>
                ) : filteredEmployees.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '48px', color: '#8b949e' }}>
                        {searchTerm ? `No employees matching "${searchTerm}"` : 'No employees found. Click "New" to add one.'}
                    </div>
                ) : filteredEmployees.map((emp) => (
                    <div
                        key={emp._id}
                        style={{
                            padding: '16px 0',
                            borderBottom: '1px solid #21262d',
                            display: 'flex',
                            alignItems: 'flex-start',
                            justifyContent: 'space-between'
                        }}
                    >
                        {/* Left side — employee info */}
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                <h3
                                    onClick={() => handleOpenModal(emp)}
                                    style={{
                                        fontSize: '20px', fontWeight: 600,
                                        color: '#1f6feb', cursor: 'pointer'
                                    }}
                                    onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                                    onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                                >
                                    {emp.name}
                                </h3>
                                <span style={{
                                    padding: '0 7px', borderRadius: '2em',
                                    fontSize: '12px', fontWeight: 500,
                                    border: '1px solid #30363d', color: '#8b949e'
                                }}>
                                    {emp.department}
                                </span>
                            </div>

                            <p style={{
                                fontSize: '13px', color: '#8b949e',
                                marginBottom: '8px', maxWidth: '500px'
                            }}>
                                {emp.email}
                            </p>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '12px', color: '#8b949e' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <div style={{
                                        width: '12px', height: '12px', borderRadius: '50%',
                                        backgroundColor: getDesignationColor(emp.designation)
                                    }}></div>
                                    {emp.designation}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#2ea043' }}></div>
                                    <span style={{ color: '#2ea043', fontWeight: 600 }}>{emp.daysAttended || 0}</span> days attended
                                </div>
                                <span>{timeAgo(emp.joiningDate)}</span>
                            </div>
                        </div>

                        {/* Right side — action buttons */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                            {currentUser?.role === 'admin' && (
                                <button
                                    onClick={() => navigate(`/employees/${emp._id}`)}
                                    style={{
                                        backgroundColor: '#238636', color: '#fff',
                                        padding: '3px 12px', borderRadius: '6px',
                                        border: '1px solid rgba(240,246,252,0.1)', fontSize: '12px',
                                        cursor: 'pointer', display: 'flex',
                                        alignItems: 'center', gap: '4px'
                                    }}
                                >
                                    View Dashboard
                                </button>
                            )}
                            <button
                                onClick={() => handleOpenModal(emp)}
                                style={{
                                    backgroundColor: '#21262d', color: '#c9d1d9',
                                    padding: '3px 12px', borderRadius: '6px',
                                    border: '1px solid #30363d', fontSize: '12px',
                                    cursor: 'pointer', display: 'flex',
                                    alignItems: 'center', gap: '4px'
                                }}
                            >
                                <Star style={{ width: '14px', height: '14px' }} />
                                Edit
                                <ChevronDown style={{ width: '12px', height: '12px' }} />
                            </button>
                            <button
                                onClick={() => handleDelete(emp._id)}
                                style={{
                                    backgroundColor: 'transparent', color: '#f85149',
                                    padding: '3px 8px', borderRadius: '6px',
                                    border: '1px solid #30363d', fontSize: '12px',
                                    cursor: 'pointer'
                                }}
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Result count */}
            {!isLoading && (
                <div style={{ padding: '16px 0', textAlign: 'center', fontSize: '14px', color: '#8b949e' }}>
                    <strong style={{ color: '#e6edf3' }}>{filteredEmployees.length}</strong> result{filteredEmployees.length !== 1 ? 's' : ''} for employees
                </div>
            )}

            {/* Add/Edit Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="gh-modal-overlay">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="gh-modal"
                        >
                            <div className="gh-modal-header">
                                <h2 style={{ fontSize: '18px', fontWeight: 600 }}>
                                    {currentEmployee ? 'Edit Employee' : 'Create a new employee'}
                                </h2>
                                <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                    <X style={{ width: '20px', height: '20px', color: '#8b949e' }} />
                                </button>
                            </div>

                            <p style={{ fontSize: '13px', color: '#8b949e', marginBottom: '16px' }}>
                                {currentEmployee
                                    ? 'Update the details for this employee.'
                                    : 'An employee is like a new team member. Fill out the details below to add them to the system.'}
                            </p>

                            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '6px', color: '#e6edf3' }}>Full Name *</label>
                                    <input className="form-input" placeholder="e.g. John Doe" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '6px', color: '#e6edf3' }}>Email *</label>
                                        <input className="form-input" placeholder="john@company.com" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '6px', color: '#e6edf3' }}>Password {currentEmployee ? '' : '*'}</label>
                                        <input className="form-input" type="password" placeholder={currentEmployee ? 'Leave blank to keep' : '••••••'} value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required={!currentEmployee} />
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '6px', color: '#e6edf3' }}>Department *</label>
                                        <input className="form-input" placeholder="e.g. Engineering" value={formData.department} onChange={(e) => setFormData({ ...formData, department: e.target.value })} required />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '6px', color: '#e6edf3' }}>Designation *</label>
                                        <input className="form-input" placeholder="e.g. Developer" value={formData.designation} onChange={(e) => setFormData({ ...formData, designation: e.target.value })} required />
                                    </div>
                                </div>

                                <div style={{ borderTop: '1px solid #30363d', paddingTop: '16px', marginTop: '8px' }}>
                                    <button type="submit" style={{
                                        backgroundColor: '#238636', color: 'white',
                                        padding: '5px 16px', borderRadius: '6px',
                                        fontSize: '14px', fontWeight: 500,
                                        border: '1px solid rgba(240,246,252,0.1)',
                                        cursor: 'pointer', width: '100%'
                                    }}>
                                        {currentEmployee ? 'Save changes' : 'Create employee'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default EmployeeManagement;
