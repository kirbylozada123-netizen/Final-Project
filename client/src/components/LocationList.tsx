import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Search, Edit2, Trash2, X, Check, MapPin } from 'lucide-react';

const API_URL = 'http://localhost:5000/api/locations';

const LocationList = () => {
    const [locations, setLocations] = useState<any[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editLocation, setEditLocation] = useState<any>(null);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newLocation, setNewLocation] = useState({ building_name: '', floor: '', room: '', description: '' });

    const fetchLocations = async () => {
        try {
            const response = await axios.get(API_URL);
            setLocations(response.data);
        } catch (err) {
            console.error("Error fetching locations:", err);
        }
    };

    useEffect(() => {
        fetchLocations();
    }, []);

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await axios.post(API_URL, newLocation);
            setNewLocation({ building_name: '', floor: '', room: '', description: '' });
            setShowAddForm(false);
            fetchLocations();
        } catch (err) {
            console.error("Error adding location:", err);
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this location?')) {
            try {
                await axios.delete(`${API_URL}/${id}`);
                fetchLocations();
            } catch (err) {
                console.error("Error deleting location:", err);
            }
        }
    };

    const startEditing = (loc: any) => {
        setEditingId(loc.location_id);
        setEditLocation({ ...loc });
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditLocation(null);
    };

    const handleUpdate = async (id: number) => {
        try {
            await axios.put(`${API_URL}/${id}`, editLocation);
            setEditingId(null);
            setEditLocation(null);
            fetchLocations();
        } catch (err) {
            console.error("Error updating location:", err);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Facility Locations</h2>
                    <p className="text-sm text-gray-500 mt-1">Manage buildings, floors, and rooms across the facility.</p>
                </div>
                <button 
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700 transition-colors shadow-sm shadow-emerald-200"
                >
                    <Plus className="w-4 h-4" />
                    Add Location
                </button>
            </div>

            {showAddForm && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-in fade-in slide-in-from-top-4 duration-300">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Register New Location</h3>
                    <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Building Name</label>
                            <input 
                                type="text" 
                                placeholder="e.g. Block A" 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newLocation.building_name}
                                onChange={e => setNewLocation({...newLocation, building_name: e.target.value})}
                                required
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Floor</label>
                            <input 
                                type="text" 
                                placeholder="e.g. 2nd Floor" 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newLocation.floor}
                                onChange={e => setNewLocation({...newLocation, floor: e.target.value})}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Room</label>
                            <input 
                                type="text" 
                                placeholder="e.g. 204" 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newLocation.room}
                                onChange={e => setNewLocation({...newLocation, room: e.target.value})}
                            />
                        </div>
                        <div className="flex items-end gap-2">
                            <button type="submit" className="flex-1 bg-emerald-600 text-white p-2 rounded-lg hover:bg-emerald-700 transition-all font-semibold text-sm">
                                Create Location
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
                            placeholder="Filter locations..." 
                            className="w-full pl-9 pr-4 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                        />
                    </div>
                </div>
                
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white border-b border-gray-100">
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Building Details</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Floor</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Room</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {locations.map(loc => (
                            <tr key={loc.location_id} className="hover:bg-gray-50/50 transition-colors group">
                                {editingId === loc.location_id ? (
                                    <>
                                        <td className="p-4">
                                            <input 
                                                type="text" 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                                value={editLocation.building_name}
                                                onChange={e => setEditLocation({...editLocation, building_name: e.target.value})}
                                            />
                                        </td>
                                        <td className="p-4">
                                            <input 
                                                type="text" 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                                value={editLocation.floor}
                                                onChange={e => setEditLocation({...editLocation, floor: e.target.value})}
                                            />
                                        </td>
                                        <td className="p-4">
                                            <input 
                                                type="text" 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                                value={editLocation.room}
                                                onChange={e => setEditLocation({...editLocation, room: e.target.value})}
                                            />
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button 
                                                    onClick={() => handleUpdate(loc.location_id)}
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
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
                                                    <MapPin className="w-4 h-4 text-emerald-600" />
                                                </div>
                                                <p className="font-bold text-gray-900 text-sm">{loc.building_name}</p>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-sm text-gray-600">{loc.floor || 'N/A'}</p>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-sm text-gray-600 font-medium">{loc.room || 'N/A'}</p>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => startEditing(loc)}
                                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(loc.location_id)}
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
                
                {locations.length === 0 && (
                    <div className="p-12 text-center">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <MapPin className="w-8 h-8 text-gray-300" />
                        </div>
                        <h3 className="text-gray-900 font-bold">No locations found</h3>
                        <p className="text-gray-500 text-sm mt-1">Start by adding buildings and rooms to your facility map.</p>
                        <button 
                            onClick={() => setShowAddForm(true)}
                            className="mt-4 text-emerald-600 font-semibold hover:text-emerald-700 text-sm"
                        >
                            + Add new location
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LocationList;
