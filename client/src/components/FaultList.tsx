import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Search, Edit2, Trash2, X, Check, AlertCircle } from 'lucide-react';

const FAULT_API_URL = 'http://localhost:5000/api/faults';
const ASSET_API_URL = 'http://localhost:5000/api/assets';
const USER_API_URL = 'http://localhost:5000/api/users';

const FaultList = () => {
    const [faults, setFaults] = useState<any[]>([]);
    const [assets, setAssets] = useState<any[]>([]);
    const [users, setUsers] = useState<any[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editFault, setEditFault] = useState<any>(null);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newFault, setNewFault] = useState({
        asset_id: '',
        reported_by: '',
        report_date: new Date().toISOString().split('T')[0],
        fault_description: '',
        severity: 'Medium',
        status: 'Open'
    });

    const fetchData = async () => {
        try {
            const [faultRes, assetRes, userRes] = await Promise.all([
                axios.get(FAULT_API_URL),
                axios.get(ASSET_API_URL),
                axios.get(USER_API_URL)
            ]);
            setFaults(faultRes.data);
            setAssets(assetRes.data);
            setUsers(userRes.data);
        } catch (err) {
            console.error("Error fetching data:", err);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const faultData = {
                ...newFault,
                asset_id: newFault.asset_id ? parseInt(newFault.asset_id as string) : null,
                reported_by: newFault.reported_by ? parseInt(newFault.reported_by as string) : null
            };
            await axios.post(FAULT_API_URL, faultData);
            setNewFault({
                asset_id: '',
                reported_by: '',
                report_date: new Date().toISOString().split('T')[0],
                fault_description: '',
                severity: 'Medium',
                status: 'Open'
            });
            setShowAddForm(false);
            fetchData();
        } catch (err) {
            console.error("Error adding fault:", err);
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this fault report?')) {
            try {
                await axios.delete(`${FAULT_API_URL}/${id}`);
                fetchData();
            } catch (err) {
                console.error("Error deleting fault:", err);
            }
        }
    };

    const startEditing = (fault: any) => {
        setEditingId(fault.fault_id);
        setEditFault({ ...fault });
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditFault(null);
    };

    const handleUpdate = async (id: number) => {
        try {
            const faultData = {
                ...editFault,
                asset_id: editFault.asset_id ? parseInt(editFault.asset_id as string) : null,
                reported_by: editFault.reported_by ? parseInt(editFault.reported_by as string) : null
            };
            await axios.put(`${FAULT_API_URL}/${id}`, faultData);
            setEditingId(null);
            setEditFault(null);
            fetchData();
        } catch (err) {
            console.error("Error updating fault:", err);
        }
    };

    const getAssetName = (id: number) => {
        const asset = assets.find(a => a.asset_id === id);
        return asset ? asset.asset_name : 'Unknown Asset';
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Fault Reports</h2>
                    <p className="text-sm text-gray-500 mt-1">Track and manage reported electrical issues and failures.</p>
                </div>
                <button 
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="flex items-center gap-2 bg-rose-600 text-white px-4 py-2 rounded-xl hover:bg-rose-700 transition-colors shadow-sm shadow-rose-200"
                >
                    <Plus className="w-4 h-4" />
                    Report Fault
                </button>
            </div>

            {showAddForm && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-in fade-in slide-in-from-top-4 duration-300">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">New Fault Report</h3>
                    <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Asset</label>
                            <select 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newFault.asset_id}
                                onChange={e => setNewFault({...newFault, asset_id: e.target.value})}
                                required
                            >
                                <option value="">Select Asset</option>
                                {assets.map(asset => (
                                    <option key={asset.asset_id} value={asset.asset_id}>{asset.asset_name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Reported By</label>
                            <select 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newFault.reported_by}
                                onChange={e => setNewFault({...newFault, reported_by: e.target.value})}
                                required
                            >
                                <option value="">Select User</option>
                                {users.map(user => (
                                    <option key={user.user_id} value={user.user_id}>{user.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Date</label>
                            <input 
                                type="date" 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newFault.report_date}
                                onChange={e => setNewFault({...newFault, report_date: e.target.value})}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Severity</label>
                            <select 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newFault.severity}
                                onChange={e => setNewFault({...newFault, severity: e.target.value})}
                            >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                                <option value="Critical">Critical</option>
                            </select>
                        </div>
                        <div className="md:col-span-3 space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Description</label>
                            <textarea 
                                placeholder="Describe the fault details..." 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newFault.fault_description}
                                onChange={e => setNewFault({...newFault, fault_description: e.target.value})}
                                rows={2}
                            />
                        </div>
                        <div className="flex items-end gap-2">
                            <button type="submit" className="flex-1 bg-rose-600 text-white p-2 rounded-lg hover:bg-rose-700 transition-all font-semibold text-sm">
                                Submit Report
                            </button>
                            <button 
                                type="button" 
                                onClick={() => setShowAddForm(false)}
                                className="p-2 text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                    <div className="relative w-72">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input 
                            type="text" 
                            placeholder="Filter faults..." 
                            className="w-full pl-9 pr-4 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                        />
                    </div>
                </div>
                
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white border-b border-gray-100">
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Asset</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Report Details</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Severity</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {faults.map(fault => (
                            <tr key={fault.fault_id} className="hover:bg-gray-50/50 transition-colors group">
                                {editingId === fault.fault_id ? (
                                    <>
                                        <td className="p-4">
                                            <select 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                                value={editFault.asset_id}
                                                onChange={e => setEditFault({...editFault, asset_id: e.target.value})}
                                            >
                                                {assets.map(asset => (
                                                    <option key={asset.asset_id} value={asset.asset_id}>{asset.asset_name}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="p-4">
                                            <textarea 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                                value={editFault.fault_description}
                                                onChange={e => setEditFault({...editFault, fault_description: e.target.value})}
                                                rows={2}
                                            />
                                        </td>
                                        <td className="p-4">
                                            <select 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                                value={editFault.severity}
                                                onChange={e => setEditFault({...editFault, severity: e.target.value})}
                                            >
                                                <option value="Low">Low</option>
                                                <option value="Medium">Medium</option>
                                                <option value="High">High</option>
                                                <option value="Critical">Critical</option>
                                            </select>
                                        </td>
                                        <td className="p-4">
                                            <select 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                                value={editFault.status}
                                                onChange={e => setEditFault({...editFault, status: e.target.value})}
                                            >
                                                <option value="Open">Open</option>
                                                <option value="In Progress">In Progress</option>
                                                <option value="Resolved">Resolved</option>
                                                <option value="Closed">Closed</option>
                                            </select>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button 
                                                    onClick={() => handleUpdate(fault.fault_id)}
                                                    className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors"
                                                >
                                                    <Check className="w-4 h-4" />
                                                </button>
                                                <button 
                                                    onClick={cancelEditing}
                                                    className="p-1.5 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </>
                                ) : (
                                    <>
                                        <td className="p-4">
                                            <p className="font-bold text-gray-900 text-sm">{getAssetName(fault.asset_id)}</p>
                                            <p className="text-xs text-gray-500 mt-0.5">Reported on {new Date(fault.report_date).toLocaleDateString()}</p>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-sm text-gray-600 line-clamp-2">{fault.fault_description || 'No description provided.'}</p>
                                        </td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                fault.severity === 'Critical' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                                                fault.severity === 'High' ? 'bg-orange-50 text-orange-700 border border-orange-100' : 
                                                fault.severity === 'Medium' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                                                'bg-blue-50 text-blue-700 border border-blue-100'
                                            }`}>
                                                {fault.severity}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                fault.status === 'Open' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                                                fault.status === 'In Progress' ? 'bg-amber-50 text-amber-700 border border-amber-100' : 
                                                'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                            }`}>
                                                {fault.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => startEditing(fault)}
                                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(fault.fault_id)}
                                                    className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
                
                {faults.length === 0 && (
                    <div className="p-12 text-center">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <AlertCircle className="w-8 h-8 text-gray-300" />
                        </div>
                        <h3 className="text-gray-900 font-bold">No faults reported</h3>
                        <p className="text-gray-500 text-sm mt-1">System is running smoothly. All electrical assets are operational.</p>
                        <button 
                            onClick={() => setShowAddForm(true)}
                            className="mt-4 text-rose-600 font-semibold hover:text-rose-700 text-sm"
                        >
                            + Report a fault
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FaultList;
