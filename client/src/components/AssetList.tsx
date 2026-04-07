import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Search, MoreHorizontal, Edit2, Trash2, X, Check, Zap } from 'lucide-react';

const API_URL = 'http://localhost:5000/api/assets';
const LOC_API_URL = 'http://localhost:5000/api/locations';

const AssetList = () => {
    const [assets, setAssets] = useState<any[]>([]);
    const [locations, setLocations] = useState<any[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editAsset, setEditAsset] = useState<any>(null);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newAsset, setNewAsset] = useState({ 
        asset_name: '', asset_type: '', manufacturer: '', status: 'Active', location_id: '' 
    });

    const fetchAssets = async () => {
        try {
            const response = await axios.get(API_URL);
            setAssets(response.data);
        } catch (err) {
            console.error("Error fetching assets:", err);
        }
    };

    const fetchLocations = async () => {
        try {
            const response = await axios.get(LOC_API_URL);
            setLocations(response.data);
        } catch (err) {
            console.error("Error fetching locations:", err);
        }
    };

    useEffect(() => {
        fetchAssets();
        fetchLocations();
    }, []);

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        const assetData = {
            ...newAsset,
            location_id: newAsset.location_id ? parseInt(newAsset.location_id as string) : null
        };
        try {
            await axios.post(API_URL, assetData);
            setNewAsset({ asset_name: '', asset_type: '', manufacturer: '', status: 'Active', location_id: '' });
            setShowAddForm(false);
            fetchAssets();
        } catch (err) {
            console.error("Error adding asset:", err);
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this asset?')) {
            try {
                await axios.delete(`${API_URL}/${id}`);
                fetchAssets();
            } catch (err) {
                console.error("Error deleting asset:", err);
            }
        }
    };

    const startEditing = (asset: any) => {
        setEditingId(asset.asset_id);
        setEditAsset({ ...asset });
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditAsset(null);
    };

    const handleUpdate = async (id: number) => {
        const assetData = {
            ...editAsset,
            location_id: editAsset.location_id ? parseInt(editAsset.location_id as string) : null
        };
        try {
            await axios.put(`${API_URL}/${id}`, assetData);
            setEditingId(null);
            setEditAsset(null);
            fetchAssets();
        } catch (err) {
            console.error("Error updating asset:", err);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Electrical Assets</h2>
                    <p className="text-sm text-gray-500 mt-1">Manage and track all electrical hardware across locations.</p>
                </div>
                <button 
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200"
                >
                    <Plus className="w-4 h-4" />
                    Add New Asset
                </button>
            </div>

            {showAddForm && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-in fade-in slide-in-from-top-4 duration-300">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Register New Asset</h3>
                    <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Asset Name</label>
                            <input 
                                type="text" 
                                placeholder="e.g. Main Transformer" 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newAsset.asset_name}
                                onChange={e => setNewAsset({...newAsset, asset_name: e.target.value})}
                                required
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Type</label>
                            <input 
                                type="text" 
                                placeholder="e.g. Power Supply" 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newAsset.asset_type}
                                onChange={e => setNewAsset({...newAsset, asset_type: e.target.value})}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Location</label>
                            <select 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newAsset.location_id}
                                onChange={e => setNewAsset({...newAsset, location_id: e.target.value})}
                                required
                            >
                                <option value="">Select Location</option>
                                {locations.map(loc => (
                                    <option key={loc.location_id} value={loc.location_id}>
                                        {loc.building_name} - {loc.room}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="flex items-end gap-2">
                            <button type="submit" className="flex-1 bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-all font-semibold text-sm">
                                Create Asset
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
                            placeholder="Filter assets..." 
                            className="w-full pl-9 pr-4 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                        />
                    </div>
                </div>
                
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white border-b border-gray-100">
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Asset Details</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Location</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {assets.map((asset, idx) => (
                            <tr key={asset.asset_id} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'} hover:bg-blue-50/40 transition-colors group`}>
                                {editingId === asset.asset_id ? (
                                    <>
                                        <td className="p-4">
                                            <div className="space-y-2">
                                                <input 
                                                    type="text" 
                                                    className="w-full p-1.5 border border-blue-200 rounded text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                                    value={editAsset.asset_name}
                                                    onChange={e => setEditAsset({...editAsset, asset_name: e.target.value})}
                                                />
                                                <input 
                                                    type="text" 
                                                    className="w-full p-1.5 border border-blue-200 rounded text-xs text-gray-500"
                                                    value={editAsset.asset_type}
                                                    onChange={e => setEditAsset({...editAsset, asset_type: e.target.value})}
                                                />
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <select 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm"
                                                value={editAsset.location_id}
                                                onChange={e => setEditAsset({...editAsset, location_id: e.target.value})}
                                            >
                                                {locations.map(loc => (
                                                    <option key={loc.location_id} value={loc.location_id}>
                                                        {loc.building_name}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="p-4">
                                            <select 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm"
                                                value={editAsset.status}
                                                onChange={e => setEditAsset({...editAsset, status: e.target.value})}
                                            >
                                                <option value="Active">Active</option>
                                                <option value="Maintenance">Maintenance</option>
                                                <option value="Faulty">Faulty</option>
                                            </select>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button 
                                                    onClick={() => handleUpdate(asset.asset_id)}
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
                                                <p className="font-bold text-gray-900 text-sm">{asset.asset_name}</p>
                                                <p className="text-xs text-gray-500 mt-0.5">{asset.asset_type || 'N/A'}</p>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                                <span>{locations.find(l => l.location_id === asset.location_id)?.building_name || 'Unassigned'}</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                asset.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                                asset.status === 'Faulty' ? 'bg-rose-50 text-rose-700 border border-rose-100' : 
                                                'bg-amber-50 text-amber-700 border border-amber-100'
                                            }`}>
                                                <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                                                    asset.status === 'Active' ? 'bg-emerald-500' :
                                                    asset.status === 'Faulty' ? 'bg-rose-500' : 'bg-amber-500'
                                                }`}></span>
                                                {asset.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => startEditing(asset)}
                                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(asset.asset_id)}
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
                
                {assets.length === 0 && (
                    <div className="p-12 text-center">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Zap className="w-8 h-8 text-gray-300" />
                        </div>
                        <h3 className="text-gray-900 font-bold">No assets found</h3>
                        <p className="text-gray-500 text-sm mt-1">Get started by adding your first electrical asset.</p>
                        <button 
                            onClick={() => setShowAddForm(true)}
                            className="mt-4 text-blue-600 font-semibold hover:text-blue-700 text-sm"
                        >
                            + Add new asset
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AssetList;
