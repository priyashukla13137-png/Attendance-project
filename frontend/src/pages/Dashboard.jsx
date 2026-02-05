import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Calendar, User, LogOut, Plus, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
    const [stats, setStats] = useState({ present: 0, absent: 0, total: 0 });
    const [history, setHistory] = useState([]);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [statsRes, historyRes] = await Promise.all([
                axios.get('http://localhost:8000/api/stats/'),
                axios.get('http://localhost:8000/api/my-attendance/')
            ]);
            setStats(statsRes.data);
            setHistory(historyRes.data);
        } catch (err) {
            console.error(err);
        }
    };

    const isAttendanceMarkedToday = history.some(record => {
        const recordDate = new Date(record.date_time).toDateString();
        const today = new Date().toDateString();
        return recordDate === today;
    });

    const chartData = [
        { name: 'Present', value: stats.present, color: '#10b981' },
        { name: 'Absent', value: stats.absent, color: '#ef4444' }
    ];

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Sidebar/Header */}
            <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <div className="bg-primary-600 p-2 rounded-lg">
                        <Calendar className="text-white w-6 h-6" />
                    </div>
                    <h1 className="text-xl font-bold text-gray-800">Attendly</h1>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-semibold text-gray-900">{user?.username}</p>
                        <p className="text-xs text-gray-500">Member</p>
                    </div>
                    <button onClick={logout} className="p-2 text-gray-400 hover:text-red-500 transition">
                        <LogOut className="w-5 h-5" />
                    </button>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto p-6 space-y-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-900">User Dashboard</h2>
                        <p className="text-gray-500">Your attendance summary for the last 30 days</p>
                    </div>
                    {!isAttendanceMarkedToday && (
                        <button
                            onClick={() => navigate('/mark')}
                            className="flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-primary-700 transition shadow-lg shadow-primary-500/30"
                        >
                            <Plus className="w-5 h-5" /> Mark Today's Attendance
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Stats Card */}
                    <div className="lg:col-span-1 bg-white p-8 rounded-2xl shadow-sm space-y-6">
                        <h3 className="text-lg font-bold text-gray-800">Attendance Ratio</h3>
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData}
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-green-50 p-4 rounded-xl text-center">
                                <p className="text-sm text-green-600 font-medium">Present</p>
                                <p className="text-2xl font-bold text-green-700">{stats.present}</p>
                            </div>
                            <div className="bg-red-50 p-4 rounded-xl text-center">
                                <p className="text-sm text-red-600 font-medium">Absent</p>
                                <p className="text-2xl font-bold text-red-700">{stats.absent}</p>
                            </div>
                        </div>
                    </div>

                    {/* History List */}
                    <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-800">Recent Logs</h3>
                            {user?.is_staff && (
                                <button
                                    onClick={() => navigate('/admin')}
                                    className="text-primary-600 text-sm font-semibold hover:underline"
                                >
                                    Go to Admin Panel
                                </button>
                            )}
                        </div>
                        <div className="divide-y divide-gray-50 max-h-[500px] overflow-y-auto">
                            {history.length > 0 ? history.map((record) => (
                                <div key={record.id} className="p-6 hover:bg-slate-50 transition flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <img
                                            src={record.selfie.startsWith('http') ? record.selfie : `http://localhost:8000${record.selfie}`}
                                            alt="Selfie"
                                            className="w-12 h-12 rounded-full object-cover border-2 border-primary-100"
                                        />
                                        <div>
                                            <p className="font-semibold text-gray-900">{new Date(record.date_time).toLocaleDateString()}</p>
                                            <p className="text-xs text-gray-500">{new Date(record.date_time).toLocaleTimeString()}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${record.status === 'Present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                            }`}>
                                            {record.status}
                                        </span>
                                        <a
                                            href={`https://www.google.com/maps?q=${record.latitude},${record.longitude}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="p-2 text-gray-400 hover:text-primary-600 transition"
                                        >
                                            <MapPin className="w-5 h-5" />
                                        </a>
                                    </div>
                                </div>
                            )) : (
                                <div className="p-20 text-center text-gray-400">
                                    <Calendar className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                    <p>No records found. Mark your attendance today!</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
