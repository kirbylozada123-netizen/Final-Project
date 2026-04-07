import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Search, Edit2, Trash2, X, Check, ClipboardCheck } from 'lucide-react';

const INSP_API_URL = 'http://localhost:5000/api/inspections';
const ASSET_API_URL = 'http://localhost:5000/api/assets';
const USER_API_URL = 'http://localhost:5000/api/users';

const InspectionList = () => {
    const [inspections, setInspections] = useState<any[]>([]);
    const [assets, setAssets] = useState<any[]>([]);
    const [users, setUsers] = useState<any[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editInspection, setEditInspection] = useState<any>(null);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newInspection, setNewInspection] = useState({
        asset_id: '',
        inspector_id: '',
        inspection_date: new Date().toISOString().split('T')[0],
        condition_status: 'Good',
        remarks: ''
    });

    const fetchData = async () => {
        try {
            const [inspRes, assetRes, userRes] = await Promise.all([
                axios.get(INSP_API_URL),
                axios.get(ASSET_API_URL),
                axios.get(USER_API_URL)
            ]);
            setInspections(inspRes.data);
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
            const inspectionData = {
                ...newInspection,
                asset_id: newInspection.asset_id ? parseInt(newInspection.asset_id as string) : null,
                inspector_id: newInspection.inspector_id ? parseInt(newInspection.inspector_id as string) : null
            };
            await axios.post(INSP_API_URL, inspectionData);
            setNewInspection({
                asset_id: '',
                inspector_id: '',
                inspection_date: new Date().toISOString().split('T')[0],
                condition_status: 'Good',
                remarks: ''
            });
            setShowAddForm(false);
            fetchData();
        } catch (err) {
            console.error("Error adding inspection:", err);
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this inspection record?')) {
            try {
                await axios.delete(`${INSP_API_URL}/${id}`);
                fetchData();
            } catch (err) {
                console.error("Error deleting inspection:", err);
            }
        }
    };

    const startEditing = (insp: any) => {
        setEditingId(insp.inspection_id);
        setEditInspection({ ...insp });
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditInspection(null);
    };

    const handleUpdate = async (id: number) => {
        try {
            const inspectionData = {
                ...editInspection,
                asset_id: editInspection.asset_id ? parseInt(editInspection.asset_id as string) : null,
                inspector_id: editInspection.inspector_id ? parseInt(editInspection.inspector_id as string) : null
            };
            await axios.put(`${INSP_API_URL}/${id}`, inspectionData);
            setEditingId(null);
            setEditInspection(null);
            fetchData();
        } catch (err) {
            console.error("Error updating inspection:", err);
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
                    <h2 className="text-2xl font-bold text-gray-900">Safety Inspections</h2>
                    <p className="text-sm text-gray-500 mt-1">Regular compliance and safety checks for all hardware.</p>
                </div>
                <button 
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200"
                >
                    <Plus className="w-4 h-4" />
                    New Inspection
                </button>
            </div>

            {showAddForm && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-in fade-in slide-in-from-top-4 duration-300">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Record Inspection</h3>
                    <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Asset</label>
                            <select 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newInspection.asset_id}
                                onChange={e => setNewInspection({...newInspection, asset_id: e.target.value})}
                                required
                            >
                                <option value="">Select Asset</option>
                                {assets.map(asset => (
                                    <option key={asset.asset_id} value={asset.asset_id}>{asset.asset_name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Inspector</label>
                            <select 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newInspection.inspector_id}
                                onChange={e => setNewInspection({...newInspection, inspector_id: e.target.value})}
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
                                value={newInspection.inspection_date}
                                onChange={e => setNewInspection({...newInspection, inspection_date: e.target.value})}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Condition</label>
                            <select 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newInspection.condition_status}
                                onChange={e => setNewInspection({...newInspection, condition_status: e.target.value})}
                            >
                                <option value="Excellent">Excellent</option>
                                <option value="Good">Good</option>
                                <option value="Fair">Fair</option>
                                <option value="Poor">Poor</option>
                            </select>
                        </div>
                        <div className="md:col-span-3 space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Remarks</label>
                            <textarea 
                                placeholder="Additional observations..." 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newInspection.remarks}
                                onChange={e => setNewInspection({...newInspection, remarks: e.target.value})}
                                rows={2}
                            />
                        </div>
                        <div className="flex items-end gap-2">
                            <button type="submit" className="flex-1 bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 transition-all font-semibold text-sm">
                                Save Inspection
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
                            placeholder="Filter inspections..." 
                            className="w-full pl-9 pr-4 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                        />
                    </div>
                </div>
                
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white border-b border-gray-100">
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Asset</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Inspector</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Condition</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {inspections.map(insp => (
                            <tr key={insp.inspection_id} className="hover:bg-gray-50/50 transition-colors group">
                                {editingId === insp.inspection_id ? (
                                    <>
                                        <td className="p-4">
                                            <select 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                                value={editInspection.asset_id}
                                                onChange={e => setEditInspection({...editInspection, asset_id: e.target.value})}
                                            >
                                                {assets.map(asset => (
                                                    <option key={asset.asset_id} value={asset.asset_id}>{asset.asset_name}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="p-4">
                                            <select 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                                value={editInspection.inspector_id}
                                                onChange={e => setEditInspection({...editInspection, inspector_id: e.target.value})}
                                            >
                                                {users.map(user => (
                                                    <option key={user.user_id} value={user.user_id}>{user.name}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="p-4">
                                            <select 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                                value={editInspection.condition_status}
                                                onChange={e => setEditInspection({...editInspection, condition_status: e.target.value})}
                                            >
                                                <option value="Excellent">Excellent</option>
                                                <option value="Good">Good</option>
                                                <option value="Fair">Fair</option>
                                                <option value="Poor">Poor</option>
                                            </select>
                                        </td>
                                        <td className="p-4">
                                            <input 
                                                type="date" 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                                value={editInspection.inspection_date.split('T')[0]}
                                                onChange={e => setEditInspection({...editInspection, inspection_date: e.target.value})}
                                            />
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button 
                                                    onClick={() => handleUpdate(insp.inspection_id)}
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
                                            <p className="font-bold text-gray-900 text-sm">{getAssetName(insp.asset_id)}</p>
                                            <p className="text-xs text-gray-500 mt-0.5">{insp.remarks || 'No remarks.'}</p>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-sm text-gray-600">{getUserName(insp.inspector_id)}</p>
                                        </td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                insp.condition_status === 'Excellent' || insp.condition_status === 'Good' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                                insp.condition_status === 'Fair' ? 'bg-amber-50 text-amber-700 border border-amber-100' : 
                                                'bg-rose-50 text-rose-700 border border-rose-100'
                                            }`}>
                                                {insp.condition_status}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-sm text-gray-600">{new Date(insp.inspection_date).toLocaleDateString()}</p>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => startEditing(insp)}
                                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(insp.inspection_id)}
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
                
                {inspections.length === 0 && (
                    <div className="p-12 text-center">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <ClipboardCheck className="w-8 h-8 text-gray-300" />
                        </div>
                        <h3 className="text-gray-900 font-bold">No inspections recorded</h3>
                        <p className="text-gray-500 text-sm mt-1">Start by adding your first safety inspection report.</p>
                        <button 
                            onClick={() => setShowAddForm(true)}
                            className="mt-4 text-indigo-600 font-semibold hover:text-indigo-700 text-sm"
                        >
                            + Record inspection
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default InspectionList;
