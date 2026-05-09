import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
    FilePlus, 
    X,
    Loader2,
    CheckCircle2,
    XCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import '../styles/EmployeeManagement.css';
import '../styles/Attendance.css';

const Leaves = () => {
    const { user } = useAuth();
    const [leaves, setLeaves] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        leaveType: 'Sick Leave', startDate: '', endDate: '', reason: ''
    });

    useEffect(() => { fetchLeaves(); }, []);

    const fetchLeaves = async () => {
        try {
            const { data } = await axios.get('http://127.0.0.1:5000/api/leaves', {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setLeaves(data);
        } catch (error) {
            console.error('Error fetching leaves', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://127.0.0.1:5000/api/leaves', formData, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            fetchLeaves();
            setIsModalOpen(false);
        } catch (error) { alert('Failed'); }
    };

    const handleUpdateStatus = async (id, status) => {
        try {
            await axios.put(`http://127.0.0.1:5000/api/leaves/${id}`, { status }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            fetchLeaves();
        } catch (error) { alert('Failed'); }
    };

    return (
        <div style={{ color: '#e6edf3' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: 600 }}>Leave Requests</h1>
                    <p style={{ fontSize: '14px', color: '#8b949e' }}>Track and process time-off applications.</p>
                </div>
                <button onClick={() => setIsModalOpen(true)} style={{
                    backgroundColor: '#238636', color: 'white', padding: '5px 16px',
                    borderRadius: '6px', fontSize: '14px', fontWeight: 500,
                    border: '1px solid rgba(240,246,252,0.1)', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '8px'
                }}>
                    <FilePlus style={{ width: '16px', height: '16px' }} /> Apply Leave
                </button>
            </div>

            <div className="gh-table-container">
                <table className="gh-table">
                    <thead>
                        <tr>
                            {user.role === 'admin' && <th>Employee</th>}
                            <th>Type</th>
                            <th>Duration</th>
                            <th>Status</th>
                            <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '32px' }}>
                                <Loader2 className="w-6 h-6 animate-spin" style={{ margin: '0 auto' }} />
                            </td></tr>
                        ) : leaves.length === 0 ? (
                            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: '#8b949e' }}>No leave requests found.</td></tr>
                        ) : leaves.map((leave) => (
                            <tr key={leave._id}>
                                {user.role === 'admin' && (
                                    <td>
                                        <p style={{ fontWeight: 500 }}>{leave.user?.name}</p>
                                        <p style={{ fontSize: '12px', color: '#8b949e' }}>{leave.user?.department}</p>
                                    </td>
                                )}
                                <td>
                                    <p style={{ fontWeight: 500 }}>{leave.leaveType}</p>
                                    <p style={{ fontSize: '12px', color: '#8b949e', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>{leave.reason}</p>
                                </td>
                                <td style={{ fontSize: '12px', color: '#8b949e' }}>
                                    {new Date(leave.startDate).toLocaleDateString()} – {new Date(leave.endDate).toLocaleDateString()}
                                </td>
                                <td>
                                    <span className={`status-badge ${leave.status === 'Approved' ? 'status-present' : leave.status === 'Rejected' ? 'status-absent' : 'status-late'}`}>
                                        {leave.status}
                                    </span>
                                </td>
                                <td style={{ textAlign: 'right' }}>
                                    {user.role === 'admin' && leave.status === 'Pending' && (
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                            <button onClick={() => handleUpdateStatus(leave._id, 'Approved')} style={{ padding: '8px', background: 'none', color: '#2ea043', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                                                <CheckCircle2 style={{ width: '16px', height: '16px' }} />
                                            </button>
                                            <button onClick={() => handleUpdateStatus(leave._id, 'Rejected')} style={{ padding: '8px', background: 'none', color: '#f85149', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                                                <XCircle style={{ width: '16px', height: '16px' }} />
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <AnimatePresence>
                {isModalOpen && (
                    <div className="gh-modal-overlay">
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="gh-modal">
                            <div className="gh-modal-header">
                                <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Apply for Leave</h2>
                                <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X style={{ width: '20px', height: '20px', color: '#8b949e' }} /></button>
                            </div>
                            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <select className="form-input" value={formData.leaveType} onChange={(e) => setFormData({...formData, leaveType: e.target.value})}>
                                    <option value="Sick Leave">Sick Leave</option>
                                    <option value="Casual Leave">Casual Leave</option>
                                    <option value="Paid Leave">Paid Leave</option>
                                </select>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                    <input type="date" className="form-input" value={formData.startDate} onChange={(e) => setFormData({...formData, startDate: e.target.value})} required />
                                    <input type="date" className="form-input" value={formData.endDate} onChange={(e) => setFormData({...formData, endDate: e.target.value})} required />
                                </div>
                                <textarea className="form-input" placeholder="Reason for leave" rows="3" value={formData.reason} onChange={(e) => setFormData({...formData, reason: e.target.value})} required style={{ resize: 'vertical' }} />
                                <button type="submit" className="login-btn">Submit Request</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Leaves;
