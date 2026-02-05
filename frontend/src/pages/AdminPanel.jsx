import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Shield, Search, MapPin, ExternalLink, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminPanel = () => {
    const [records, setRecords] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchRecords();
    }, []);

    const fetchRecords = async () => {
        try {
            const res = await axios.get('http://localhost:8000/api/admin/attendance/');
            setRecords(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filtered = records.filter(r =>
        r.user.username.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-slate-50">
            <nav className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/')} className="p-2 hover:bg-slate-100 rounded-full transition text-gray-500">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2">
                        <Shield className="text-primary-600 w-6 h-6" />
                        <h1 className="text-xl font-bold text-gray-800">Admin Control</h1>
                    </div>
                </div>
                <div className="relative w-full max-w-md hidden sm:block">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search by username..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition"
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </nav>

            <main className="max-w-7xl mx-auto p-6">
                <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
                        <h2 className="text-2xl font-bold text-gray-800">All Users Attendance</h2>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                            {records.length} total entries
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50 text-slate-500 text-left text-sm font-semibold uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">User</th>
                                    <th className="px-6 py-4">Selfie</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Location</th>
                                    <th className="px-6 py-4">Time</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filtered.map((record) => (
                                    <tr key={record.id} className="hover:bg-slate-50 transition">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold">
                                                    {record.user.username[0].toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900">{record.user.username}</p>
                                                    <p className="text-xs text-gray-500">{record.user.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <a
                                                href={`http://localhost:8000${record.selfie}`}
                                                target="_blank"
                                                className="relative group block w-12 h-12"
                                            >
                                                <img
                                                    src={`http://localhost:8000${record.selfie}`}
                                                    alt="Selfie"
                                                    className="w-full h-full rounded-lg object-cover border border-gray-200"
                                                />
                                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 rounded-lg flex items-center justify-center transition">
                                                    <ExternalLink className="text-white w-4 h-4" />
                                                </div>
                                            </a>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${record.status === 'Present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                                }`}>
                                                {record.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            <a
                                                href={`https://www.google.com/maps?q=${record.latitude},${record.longitude}`}
                                                target="_blank"
                                                className="flex items-center gap-2 text-primary-600 hover:underline"
                                            >
                                                <MapPin className="w-4 h-4" /> View Map
                                            </a>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-sm text-gray-700 font-medium">{new Date(record.date_time).toLocaleDateString()}</p>
                                            <p className="text-xs text-gray-500">{new Date(record.date_time).toLocaleTimeString()}</p>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AdminPanel;
