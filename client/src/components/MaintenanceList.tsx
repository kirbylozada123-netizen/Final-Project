import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Search, Edit2, Trash2, X, Check, Wrench } from 'lucide-react';

const MAINT_API_URL = 'http://localhost:5000/api/maintenance';
const ASSET_API_URL = 'http://localhost:5000/api/assets';
const USER_API_URL = 'http://localhost:5000/api/users';

const MaintenanceList = () => {
    const [records, setRecords] = useState<any[]>([]);
    const [assets, setAssets] = useState<any[]>([]);
    const [users, setUsers] = useState<any[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editRecord, setEditRecord] = useState<any>(null);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newRecord, setNewRecord] = useState({
        asset_id: '',
        technician_id: '',
        maintenance_type: '',
        description: '',
        maintenance_date: new Date().toISOString().split('T')[0],
        next_due_date: '',
        status: 'Scheduled'
    });

    const fetchData = async () => {
        try {
            const [maintRes, assetRes, userRes] = await Promise.all([
                axios.get(MAINT_API_URL),
                axios.get(ASSET_API_URL),
                axios.get(USER_API_URL)
            ]);
            setRecords(maintRes.data);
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
            const recordData = {
                ...newRecord,
                asset_id: newRecord.asset_id ? parseInt(newRecord.asset_id as string) : null,
                technician_id: newRecord.technician_id ? parseInt(newRecord.technician_id as string) : null
            };
            await axios.post(MAINT_API_URL, recordData);
            setNewRecord({
                asset_id: '',
                technician_id: '',
                maintenance_type: '',
                description: '',
                maintenance_date: new Date().toISOString().split('T')[0],
                next_due_date: '',
                status: 'Scheduled'
            });
            setShowAddForm(false);
            fetchData();
        } catch (err) {
            console.error("Error adding maintenance record:", err);
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this maintenance record?')) {
            try {
                await axios.delete(`${MAINT_API_URL}/${id}`);
                fetchData();
            } catch (err) {
                console.error("Error deleting record:", err);
            }
        }
    };

    const startEditing = (record: any) => {
        setEditingId(record.maintenance_id);
        setEditRecord({ ...record });
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditRecord(null);
    };

    const handleUpdate = async (id: number) => {
        try {
            const recordData = {
                ...editRecord,
                asset_id: editRecord.asset_id ? parseInt(editRecord.asset_id as string) : null,
                technician_id: editRecord.technician_id ? parseInt(editRecord.technician_id as string) : null
            };
            await axios.put(`${MAINT_API_URL}/${id}`, recordData);
            setEditingId(null);
            setEditRecord(null);
            fetchData();
        } catch (err) {
            console.error("Error updating maintenance record:", err);
        }
    };

    const getAssetName = (id: number) => {
        const asset = assets.find(a => a.asset_id === id);
        return asset ? asset.asset_name : 'Unknown Asset';
    };

    const getUserName = (id: number) => {
        const user = users.find(u => u.user_id === id);
        return user ? user.name : 'Unknown User';
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Maintenance Records</h2>
                    <p className="text-sm text-gray-500 mt-1">Keep track of routine services and technical repairs.</p>
                </div>
                <button 
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200"
                >
                    <Plus className="w-4 h-4" />
                    New Record
                </button>
            </div>

            {showAddForm && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-in fade-in slide-in-from-top-4 duration-300">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Add Maintenance Record</h3>
                    <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Asset</label>
                            <select 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newRecord.asset_id}
                                onChange={e => setNewRecord({...newRecord, asset_id: e.target.value})}
                                required
                            >
                                <option value="">Select Asset</option>
                                {assets.map(asset => (
                                    <option key={asset.asset_id} value={asset.asset_id}>{asset.asset_name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Technician</label>
                            <select 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newRecord.technician_id}
                                onChange={e => setNewRecord({...newRecord, technician_id: e.target.value})}
                                required
                            >
                                <option value="">Select User</option>
                                {users.map(user => (
                                    <option key={user.user_id} value={user.user_id}>{user.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Type</label>
                            <input 
                                type="text" 
                                placeholder="e.g. Routine" 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newRecord.maintenance_type}
                                onChange={e => setNewRecord({...newRecord, maintenance_type: e.target.value})}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Date</label>
                            <input 
                                type="date" 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newRecord.maintenance_date}
                                onChange={e => setNewRecord({...newRecord, maintenance_date: e.target.value})}
                            />
                        </div>
                        <div className="md:col-span-2 space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Description</label>
                            <textarea 
                                placeholder="Work details..." 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newRecord.description}
                                onChange={e => setNewRecord({...newRecord, description: e.target.value})}
                                rows={2}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Next Due</label>
                            <input 
                                type="date" 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newRecord.next_due_date}
                                onChange={e => setNewRecord({...newRecord, next_due_date: e.target.value})}
                            />
                        </div>
                        <div className="flex items-end gap-2">
                            <button type="submit" className="flex-1 bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-all font-semibold text-sm">
                                Create Record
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
                            placeholder="Filter records..." 
                            className="w-full pl-9 pr-4 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                        />
                    </div>
                </div>
                
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white border-b border-gray-100">
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Asset / Technician</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Type</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {records.map(record => (
                            <tr key={record.maintenance_id} className="hover:bg-gray-50/50 transition-colors group">
                                {editingId === record.maintenance_id ? (
                                    <>
                                        <td className="p-4">
                                            <div className="space-y-2">
                                                <select 
                                                    className="w-full p-1.5 border border-blue-200 rounded text-sm"
                                                    value={editRecord.asset_id}
                                                    onChange={e => setEditRecord({...editRecord, asset_id: e.target.value})}
                                                >
                                                    {assets.map(asset => (
                                                        <option key={asset.asset_id} value={asset.asset_id}>{asset.asset_name}</option>
                                                    ))}
                                                </select>
                                                <select 
                                                    className="w-full p-1.5 border border-blue-200 rounded text-sm"
                                                    value={editRecord.technician_id}
                                                    onChange={e => setEditRecord({...editRecord, technician_id: e.target.value})}
                                                >
                                                    {users.map(user => (
                                                        <option key={user.user_id} value={user.user_id}>{user.name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <input 
                                                type="text" 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm"
                                                value={editRecord.maintenance_type}
                                                onChange={e => setEditRecord({...editRecord, maintenance_type: e.target.value})}
                                            />
                                        </td>
                                        <td className="p-4">
                                            <input 
                                                type="date" 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm"
                                                value={editRecord.maintenance_date.split('T')[0]}
                                                onChange={e => setEditRecord({...editRecord, maintenance_date: e.target.value})}
                                            />
                                        </td>
                                        <td className="p-4">
                                            <select 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm"
                                                value={editRecord.status}
                                                onChange={e => setEditRecord({...editRecord, status: e.target.value})}
                                            >
                                                <option value="Scheduled">Scheduled</option>
                                                <option value="In Progress">In Progress</option>
                                                <option value="Completed">Completed</option>
                                            </select>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button 
                                                    onClick={() => handleUpdate(record.maintenance_id)}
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
                                            <div>
                                                <p className="font-bold text-gray-900 text-sm">{getAssetName(record.asset_id)}</p>
                                                <p className="text-xs text-gray-500 mt-0.5">By {getUserName(record.technician_id)}</p>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-sm text-gray-600">{record.maintenance_type || 'General'}</p>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-sm text-gray-600">{new Date(record.maintenance_date).toLocaleDateString()}</p>
                                        </td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                record.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                                record.status === 'In Progress' ? 'bg-amber-50 text-amber-700 border border-amber-100' : 
                                                'bg-blue-50 text-blue-700 border border-blue-100'
                                            }`}>
                                                {record.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => startEditing(record)}
                                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(record.maintenance_id)}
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
                
                {records.length === 0 && (
                    <div className="p-12 text-center">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Wrench className="w-8 h-8 text-gray-300" />
                        </div>
                        <h3 className="text-gray-900 font-bold">No records found</h3>
                        <p className="text-gray-500 text-sm mt-1">Maintenance history will appear here once technical work is logged.</p>
                        <button 
                            onClick={() => setShowAddForm(true)}
                            className="mt-4 text-blue-600 font-semibold hover:text-blue-700 text-sm"
                        >
                            + Add record
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MaintenanceList;
