import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import ContributionGraph from '../components/ContributionGraph';
import { 
    Star, 
    Users, 
    MapPin, 
    Link as LinkIcon,
    AtSign,
    Award,
    Briefcase,
    Activity
} from 'lucide-react';
import '../styles/Dashboard.css';

const Dashboard = () => {
    const { user } = useAuth();
    const { id } = useParams();
    const navigate = useNavigate();
    const [employees, setEmployees] = useState([]);
    
    // State for the specific profile being viewed
    const [profileUser, setProfileUser] = useState(null);
    const [attendanceData, setAttendanceData] = useState([]);
    const [leavesData, setLeavesData] = useState([]);

    useEffect(() => {
        // Fetch all employees for the "Popular Employees" grid if admin
        if (user?.role === 'admin') {
            fetchAllEmployees();
        }
    }, [user]);

    useEffect(() => {
        // Fetch specific profile data (either the ID in URL, or self)
        const fetchProfileData = async () => {
            const targetId = id || user._id;
            try {
                const { data } = await axios.get(`http://127.0.0.1:5000/api/employees/${targetId}/overview`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setProfileUser(data.employee);
                setAttendanceData(data.attendance);
                setLeavesData(data.leaves);
            } catch (error) {
                console.error('Error fetching profile overview', error);
            }
        };

        if (user) {
            fetchProfileData();
        }
    }, [id, user]);

    const fetchAllEmployees = async () => {
        try {
            const { data } = await axios.get('http://127.0.0.1:5000/api/employees', {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setEmployees(data);
        } catch (error) {
            console.error('Error fetching employees', error);
        }
    };

    const handleLeaveAction = async (leaveId, status) => {
        try {
            await axios.put(`http://127.0.0.1:5000/api/leaves/${leaveId}`, 
                { status },
                { headers: { Authorization: `Bearer ${user.token}` } }
            );
            // Refresh leaves data
            const targetId = id || user._id;
            const { data } = await axios.get(`http://127.0.0.1:5000/api/employees/${targetId}/overview`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setLeavesData(data.leaves);
        } catch (error) {
            console.error('Error updating leave', error);
        }
    };

    const getDesignationColor = (designation) => {
        const colors = {
            'Developer': '#f1e05a',
            'Designer': '#e34c26',
            'Manager': '#3178c6',
            'Analyst': '#2ea043',
            'Engineer': '#8250df',
            'Administrator': '#fd8c73',
            'HR': '#f97583',
        };
        const match = Object.keys(colors).find(k => designation?.toLowerCase().includes(k.toLowerCase()));
        return match ? colors[match] : '#8b949e';
    };

    if (!profileUser) {
        return <div style={{ color: '#e6edf3', padding: '20px' }}>Loading profile...</div>;
    }

    const bios = [
        'Code enthusiast passionate about learning, solving problems, and building innovative solutions.',
        'Dedicated professional focused on delivering high-quality results and driving team success.',
        'Creative thinker always looking for new ways to optimize workflows and improve efficiency.',
        'Detail-oriented developer with a strong foundation in modern web technologies.',
        'Collaborative team player who excels in fast-paced, dynamic environments.'
    ];
    const bioIndex = profileUser.name.length % bios.length;

    const profile = {
        name: profileUser.name,
        username: profileUser.name.split(' ').join('').toLowerCase() || 'Necromacker',
        bio: bios[bioIndex],
        avatar: 'https://avatars.githubusercontent.com/u/101881682?v=4',
        location: 'India',
        linkedin: `in/${profileUser.name.split(' ').join('').toLowerCase()}`,
        twitter: `@${profileUser.name.split(' ')[0]}_04`,
        department: profileUser.department || 'IT',
        designation: profileUser.designation || 'Administrator',
    };

    // Show top 6 employees as pinned cards
    const pinnedEmployees = employees.slice(0, 6);

    // Calculate total days attended
    const totalDays = attendanceData.filter(a => a.status === 'Present' || a.status === 'Late').length;

    // Get leaves from current month or pending leaves
    const recentLeaves = leavesData.filter(l => {
        const leaveDate = new Date(l.startDate);
        const today = new Date();
        const isCurrentMonth = leaveDate.getMonth() === today.getMonth() && leaveDate.getFullYear() === today.getFullYear();
        return isCurrentMonth || l.status === 'Pending';
    });

    return (
        <div style={{ color: '#e6edf3' }}>
            <div style={{ display: 'flex', gap: '32px' }}>

                {/* ===== LEFT SIDEBAR — Profile ===== */}
                <div style={{ width: '296px', flexShrink: 0 }}>
                    <div style={{ position: 'relative', marginBottom: '16px' }}>
                        <img 
                            src={profile.avatar} alt="Avatar" 
                            style={{
                                width: '296px', height: '296px', borderRadius: '50%',
                                border: '1px solid #30363d', objectFit: 'cover'
                            }}
                        />
                        <div style={{
                            position: 'absolute', bottom: '12px', right: '12px',
                            width: '36px', height: '36px', borderRadius: '50%',
                            backgroundColor: '#161b22', border: '1px solid #30363d',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', fontSize: '18px'
                        }}>😊</div>
                    </div>

                    <h1 style={{ fontSize: '24px', fontWeight: 'bold', lineHeight: 1.25 }}>{profile.name}</h1>
                    <p style={{ fontSize: '20px', color: '#8b949e', fontWeight: 300, marginBottom: '16px', lineHeight: 1.25 }}>{profile.username}</p>
                    <p style={{ fontSize: '14px', marginBottom: '16px', lineHeight: 1.5 }}>{profile.bio}</p>

                    <button 
                        onClick={() => {
                            if (user?.role === 'admin') navigate('/employees');
                            else alert('Please contact an administrator to edit your profile details.');
                        }}
                        style={{
                        width: '100%', backgroundColor: '#21262d', color: '#c9d1d9',
                        padding: '5px 16px', borderRadius: '6px', border: '1px solid #30363d',
                        fontSize: '14px', fontWeight: 500, marginBottom: '16px', cursor: 'pointer'
                    }}>Edit profile</button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '14px', color: '#8b949e', marginBottom: '16px' }}>
                        <Users style={{ width: '16px', height: '16px' }} />
                        <span style={{ color: '#e6edf3', fontWeight: 600 }}>{employees.length}</span> employees
                        <span style={{ margin: '0 2px' }}>·</span>
                        <span style={{ color: '#e6edf3', fontWeight: 600 }}>
                            {[...new Set(employees.map(e => e.department))].length}
                        </span> departments
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '14px', marginBottom: '24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Briefcase style={{ width: '16px', height: '16px', color: '#8b949e', flexShrink: 0 }} />
                            <span>{profile.department} — {profile.designation}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <MapPin style={{ width: '16px', height: '16px', color: '#8b949e', flexShrink: 0 }} />
                            <span>{profile.location}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <LinkIcon style={{ width: '16px', height: '16px', color: '#8b949e', flexShrink: 0 }} />
                            <a href={`https://linkedin.com/${profile.linkedin}`} style={{ color: '#e6edf3', textDecoration: 'none' }}>{profile.linkedin}</a>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <AtSign style={{ width: '16px', height: '16px', color: '#8b949e', flexShrink: 0 }} />
                            <span>{profile.twitter}</span>
                        </div>
                    </div>

                    <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '8px' }}>Achievements</h3>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        {[
                            { icon: Award, gradient: 'linear-gradient(135deg, #1f6feb, #8250df)' },
                            { icon: Star, gradient: 'linear-gradient(135deg, #238636, #2ea043)' },
                            { icon: Users, gradient: 'linear-gradient(135deg, #fd8c73, #da3633)' },
                        ].map((a, i) => {
                            const Icon = a.icon;
                            return (
                                <div key={i} style={{
                                    width: '56px', height: '56px', borderRadius: '50%',
                                    background: a.gradient, display: 'flex',
                                    alignItems: 'center', justifyContent: 'center'
                                }}>
                                    <Icon style={{ width: '28px', height: '28px', color: '#fff' }} />
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* ===== RIGHT MAIN ===== */}
                <div style={{ flex: 1, minWidth: 0 }}>

                    {/* Popular Employees header */}
                    {user?.role === 'admin' && !id && (
                        <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                <h3 style={{ fontSize: '16px' }}>Popular Employees</h3>
                                <span style={{ fontSize: '12px', color: '#1f6feb', cursor: 'pointer' }}>Customize your pins</span>
                            </div>

                            {/* Employee cards grid */}
                            <div className="repo-grid" style={{ marginBottom: '32px' }}>
                                {pinnedEmployees.map(emp => (
                                    <div key={emp._id} className="repo-card" style={{
                                        display: 'flex', flexDirection: 'column',
                                        justifyContent: 'space-between', minHeight: '100px', cursor: 'pointer'
                                    }} onClick={() => navigate(`/employees/${emp._id}`)}>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                                                <h4 style={{ color: '#1f6feb', fontWeight: 600 }}>{emp.name}</h4>
                                                <span style={{
                                                    padding: '0 7px', borderRadius: '2em', fontSize: '12px',
                                                    border: '1px solid #30363d', color: '#8b949e'
                                                }}>{emp.department}</span>
                                            </div>
                                            <p style={{ fontSize: '12px', color: '#8b949e', marginBottom: '16px' }}>{emp.email}</p>
                                        </div>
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
                                                <span style={{ color: '#2ea043', fontWeight: 600 }}>{emp.daysAttended || 0}</span> days
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {/* Attendance Contribution Graph */}
                    <ContributionGraph attendanceData={attendanceData} totalDays={totalDays} seedId={profileUser._id} />

                    {/* Contribution activity */}
                    <div style={{ marginTop: '24px' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: 400, marginBottom: '16px' }}>Contribution activity</h3>
                        <div style={{ borderLeft: '2px solid #30363d', paddingLeft: '20px', marginLeft: '8px' }}>
                            <div style={{ marginBottom: '24px' }}>
                                <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>Recent Leaves & Requests</h4>
                                {recentLeaves.length > 0 ? recentLeaves.map(leave => (
                                    <div key={leave._id} style={{
                                        backgroundColor: '#161b22', border: '1px solid #30363d',
                                        borderRadius: '6px', padding: '12px 16px',
                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                        fontSize: '13px', color: '#8b949e', marginBottom: '8px'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ 
                                                width: '8px', height: '8px', borderRadius: '50%', 
                                                backgroundColor: leave.status === 'Pending' ? '#d29922' : leave.status === 'Approved' ? '#2ea043' : '#f85149', 
                                                flexShrink: 0 
                                            }}></span>
                                            <div>
                                                Took <strong style={{ color: '#e6edf3', margin: '0 4px' }}>{leave.leaveType}</strong> 
                                                on {new Date(leave.startDate).toLocaleDateString()}
                                                <span style={{ marginLeft: '8px', fontSize: '12px', color: '#8b949e' }}>({leave.status})</span>
                                            </div>
                                        </div>
                                        
                                        {user?.role === 'admin' && leave.status === 'Pending' && (
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button onClick={() => handleLeaveAction(leave._id, 'Approved')} style={{
                                                    backgroundColor: '#2ea043', color: '#fff', border: 'none', borderRadius: '4px',
                                                    padding: '4px 8px', fontSize: '12px', cursor: 'pointer'
                                                }}>Approve</button>
                                                <button onClick={() => handleLeaveAction(leave._id, 'Rejected')} style={{
                                                    backgroundColor: '#f85149', color: '#fff', border: 'none', borderRadius: '4px',
                                                    padding: '4px 8px', fontSize: '12px', cursor: 'pointer'
                                                }}>Reject</button>
                                            </div>
                                        )}
                                    </div>
                                )) : (
                                    <div style={{
                                        backgroundColor: '#161b22', border: '1px solid #30363d',
                                        borderRadius: '6px', padding: '12px 16px',
                                        display: 'flex', alignItems: 'center', gap: '8px',
                                        fontSize: '13px', color: '#8b949e'
                                    }}>
                                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#8b949e', flexShrink: 0 }}></span>
                                        No recent leaves or requests
                                    </div>
                                )}
                            </div>
                            
                            <div style={{ marginBottom: '24px' }}>
                                <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>Overall Stats</h4>
                                <div style={{
                                    backgroundColor: '#161b22', border: '1px solid #30363d',
                                    borderRadius: '6px', padding: '12px 16px',
                                    display: 'flex', alignItems: 'center', gap: '8px',
                                    fontSize: '13px', color: '#8b949e'
                                }}>
                                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#2ea043', flexShrink: 0 }}></span>
                                    Total <strong style={{ color: '#e6edf3', margin: '0 4px' }}>{totalDays} days</strong> attended this past year
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
