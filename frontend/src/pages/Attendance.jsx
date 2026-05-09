import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config';

import { useAuth } from '../context/AuthContext';
import ContributionGraph from '../components/ContributionGraph';
import { 
    Clock, 
    CheckCircle2, 
    Loader2
} from 'lucide-react';
import '../styles/Attendance.css';

const Attendance = () => {
    const { user } = useAuth();
    const [records, setRecords] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [markingAttendance, setMarkingAttendance] = useState(false);

    useEffect(() => {
        fetchRecords();
    }, []);

    const fetchRecords = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/attendance`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setRecords(data);
        } catch (error) {
            console.error('Error fetching attendance', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleMarkAttendance = async (status) => {
        setMarkingAttendance(true);
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        try {
            await axios.post(`${API_URL}/attendance`, {
                status,
                timeIn: status === 'Present' ? time : null,
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            fetchRecords();
        } catch (error) {
            alert('Failed to mark attendance');
        } finally {
            setMarkingAttendance(false);
        }
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'Present': return 'status-present';
            case 'Absent': return 'status-absent';
            case 'Late': return 'status-late';
            default: return '';
        }
    };

    const todayDate = new Date().toISOString().split('T')[0];
    const isAlreadyMarked = records.some(r => {
        const userId = typeof r.user === 'object' ? r.user._id : r.user;
        return r.date === todayDate && userId === user._id;
    });

    return (
        <div style={{ color: '#e6edf3' }}>
            <header style={{ marginBottom: '24px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 600 }}>Attendance Activity</h1>
                <p style={{ fontSize: '14px', color: '#8b949e' }}>Monitor daily presence and contribution history.</p>
            </header>

            {user.role === 'employee' && (
                <div style={{
                    backgroundColor: '#161b22', border: '1px solid #30363d',
                    borderRadius: '6px', padding: '24px', marginBottom: '32px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    flexWrap: 'wrap', gap: '16px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{
                            width: '40px', height: '40px', borderRadius: '50%',
                            backgroundColor: 'rgba(35,134,54,0.1)', display: 'flex',
                            alignItems: 'center', justifyContent: 'center', color: '#2ea043'
                        }}>
                            <Clock style={{ width: '20px', height: '20px' }} />
                        </div>
                        <div>
                            <h3 style={{ fontSize: '14px', fontWeight: 600 }}>Daily Check-in</h3>
                            <p style={{ fontSize: '12px', color: '#8b949e' }}>{new Date().toDateString()}</p>
                        </div>
                    </div>

                    {isAlreadyMarked ? (
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: '8px',
                            fontSize: '14px', color: '#2ea043', fontWeight: 500,
                            backgroundColor: 'rgba(35,134,54,0.1)', padding: '8px 16px',
                            borderRadius: '6px', border: '1px solid rgba(35,134,54,0.4)'
                        }}>
                            <CheckCircle2 style={{ width: '16px', height: '16px' }} />
                            Checked in for today
                        </div>
                    ) : (
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button onClick={() => handleMarkAttendance('Present')} disabled={markingAttendance}
                                style={{
                                    backgroundColor: '#238636', color: 'white', padding: '5px 16px',
                                    borderRadius: '6px', fontSize: '12px', fontWeight: 500,
                                    border: '1px solid rgba(240,246,252,0.1)', cursor: 'pointer'
                                }}>
                                Mark Present
                            </button>
                            <button onClick={() => handleMarkAttendance('Late')} disabled={markingAttendance}
                                style={{
                                    backgroundColor: '#21262d', color: '#c9d1d9', padding: '5px 16px',
                                    borderRadius: '6px', fontSize: '12px', border: '1px solid #30363d', cursor: 'pointer'
                                }}>
                                Mark Late
                            </button>
                        </div>
                    )}
                </div>
            )}



            <div className="gh-table-container">
                <div style={{ backgroundColor: '#161b22', padding: '12px 16px', borderBottom: '1px solid #30363d' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600 }}>Attendance Logs</h3>
                </div>
                <table className="gh-table">
                    <thead>
                        <tr>
                            {user.role === 'admin' && <th>Employee</th>}
                            <th>Date</th>
                            <th>Status</th>
                            <th>Check-in</th>
                            <th style={{ textAlign: 'right' }}>Check-out</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: '#8b949e' }}>
                                    <Loader2 className="w-6 h-6 animate-spin" style={{ margin: '0 auto' }} />
                                </td>
                            </tr>
                        ) : records.length === 0 ? (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: '#8b949e' }}>No activity logs found.</td>
                            </tr>
                        ) : records.map((record) => (
                            <tr key={record._id}>
                                {user.role === 'admin' && (
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div style={{
                                                width: '24px', height: '24px', borderRadius: '50%',
                                                backgroundColor: '#21262d', fontSize: '10px',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                                            }}>
                                                {record.user?.name?.charAt(0)}
                                            </div>
                                            <span style={{ fontWeight: 500 }}>{record.user?.name}</span>
                                        </div>
                                    </td>
                                )}
                                <td style={{ color: '#8b949e' }}>{new Date(record.date).toLocaleDateString()}</td>
                                <td>
                                    <span className={`status-badge ${getStatusClass(record.status)}`}>
                                        {record.status}
                                    </span>
                                </td>
                                <td style={{ color: '#8b949e' }}>{record.timeIn || '--:--'}</td>
                                <td style={{ color: '#8b949e', textAlign: 'right' }}>{record.timeOut || '--:--'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Attendance;
