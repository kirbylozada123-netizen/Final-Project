import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  Zap, 
  Settings, 
  AlertTriangle, 
  Briefcase, 
  TrendingUp, 
  ArrowUpRight,
  ArrowDownRight,
  Clock
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const Dashboard = () => {
    const [stats, setStats] = useState({ 
        assets: 0, 
        locations: 0, 
        users: 0,
        maintenance: 0,
        inspections: 0,
        faults: 0,
        workOrders: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [assets, locations, users, maint, insp, faults, wo] = await Promise.all([
                    axios.get(`${API_URL}/assets`),
                    axios.get(`${API_URL}/locations`),
                    axios.get(`${API_URL}/users`),
                    axios.get(`${API_URL}/maintenance`),
                    axios.get(`${API_URL}/inspections`),
                    axios.get(`${API_URL}/faults`),
                    axios.get(`${API_URL}/work-orders`)
                ]);
                setStats({
                    assets: assets.data.length,
                    locations: locations.data.length,
                    users: users.data.length,
                    maintenance: maint.data.length,
                    inspections: insp.data.length,
                    faults: faults.data.length,
                    workOrders: wo.data.length
                });
            } catch (err) {
                console.error("Error fetching stats:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const statCards = [
        { label: 'Total Assets', value: stats.assets, icon: Zap, color: 'blue', trend: '+12%', up: true },
        { label: 'Maintenance Due', value: stats.maintenance, icon: Settings, color: 'amber', trend: '-2%', up: false },
        { label: 'Active Faults', value: stats.faults, icon: AlertTriangle, color: 'red', trend: '+1', up: true },
        { label: 'Work Orders', value: stats.workOrders, icon: Briefcase, color: 'emerald', trend: 'Steady', up: true },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-gray-900">System Overview</h2>
                <p className="text-gray-500 mt-1">Real-time monitoring of your electrical assets and infrastructure.</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start">
                            <div className={`p-3 rounded-xl bg-${stat.color}-50 text-${stat.color}-600`}>
                                <stat.icon className="w-6 h-6" />
                            </div>
                            <div className={`flex items-center gap-1 text-xs font-medium ${stat.up ? 'text-emerald-600' : 'text-amber-600'}`}>
                                {stat.trend}
                                {stat.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                            </div>
                        </div>
                        <div className="mt-4">
                            <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                            <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-gray-900">Recent Activity</h3>
                        <button className="text-sm text-blue-600 font-semibold hover:text-blue-700">View All</button>
                    </div>
                    <div className="space-y-6">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="flex gap-4 items-start">
                                <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center flex-shrink-0">
                                    <Clock className="w-5 h-5 text-gray-400" />
                                </div>
                                <div className="flex-1 border-b border-gray-50 pb-4">
                                    <p className="text-sm font-semibold text-gray-800">New Fault Reported</p>
                                    <p className="text-xs text-gray-500 mt-1">Main Generator Unit 4 reported a high temperature warning at Section A.</p>
                                    <p className="text-[10px] text-gray-400 mt-2">2 hours ago</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                
                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-2xl shadow-lg text-white">
                        <TrendingUp className="w-10 h-10 mb-4 opacity-80" />
                        <h3 className="text-xl font-bold">Maintenance Score</h3>
                        <p className="text-4xl font-black mt-2">94%</p>
                        <p className="text-sm mt-4 opacity-80">Excellent! Your preventative maintenance is ahead of schedule.</p>
                    </div>
                    
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">Quick Stats</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-500">Locations</span>
                                <span className="text-sm font-bold">{stats.locations}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-500">Inspections</span>
                                <span className="text-sm font-bold">{stats.inspections}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-500">Registered Users</span>
                                <span className="text-sm font-bold">{stats.users}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
