import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Search, Edit2, Trash2, X, Check, Users } from 'lucide-react';

const API_URL = 'http://localhost:5000/api/users';

const UserList = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editUser, setEditUser] = useState<any>(null);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newUser, setNewUser] = useState({ name: '', role: '', email: '', phone: '' });

    const fetchUsers = async () => {
        try {
            const response = await axios.get(API_URL);
            setUsers(response.data);
        } catch (err) {
            console.error("Error fetching users:", err);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await axios.post(API_URL, newUser);
            setNewUser({ name: '', role: '', email: '', phone: '' });
            setShowAddForm(false);
            fetchUsers();
        } catch (err) {
            console.error("Error adding user:", err);
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await axios.delete(`${API_URL}/${id}`);
                fetchUsers();
            } catch (err) {
                console.error("Error deleting user:", err);
            }
        }
    };

    const startEditing = (user: any) => {
        setEditingId(user.user_id);
        setEditUser({ ...user });
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditUser(null);
    };

    const handleUpdate = async (id: number) => {
        try {
            await axios.put(`${API_URL}/${id}`, editUser);
            setEditingId(null);
            setEditUser(null);
            fetchUsers();
        } catch (err) {
            console.error("Error updating user:", err);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
                    <p className="text-sm text-gray-500 mt-1">Manage system access, roles, and contact information.</p>
                </div>
                <button 
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-xl hover:bg-purple-700 transition-colors shadow-sm shadow-purple-200"
                >
                    <Plus className="w-4 h-4" />
                    Add New User
                </button>
            </div>

            {showAddForm && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-in fade-in slide-in-from-top-4 duration-300">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Register New User</h3>
                    <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Full Name</label>
                            <input 
                                type="text" 
                                placeholder="e.g. John Doe" 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newUser.name}
                                onChange={e => setNewUser({...newUser, name: e.target.value})}
                                required
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Role</label>
                            <input 
                                type="text" 
                                placeholder="e.g. Technician" 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newUser.role}
                                onChange={e => setNewUser({...newUser, role: e.target.value})}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Email</label>
                            <input 
                                type="email" 
                                placeholder="john@example.com" 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newUser.email}
                                onChange={e => setNewUser({...newUser, email: e.target.value})}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Phone</label>
                            <input 
                                type="text" 
                                placeholder="+1 (555) 000-0000" 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newUser.phone}
                                onChange={e => setNewUser({...newUser, phone: e.target.value})}
                            />
                        </div>
                        <div className="flex items-end gap-2">
                            <button type="submit" className="flex-1 bg-purple-600 text-white p-2 rounded-lg hover:bg-purple-700 transition-all font-semibold text-sm">
                                Create User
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
                            placeholder="Filter users..." 
                            className="w-full pl-9 pr-4 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                        />
                    </div>
                </div>
                
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white border-b border-gray-100">
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">User</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Role</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Email</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {users.map(user => (
                            <tr key={user.user_id} className="hover:bg-gray-50/50 transition-colors group">
                                {editingId === user.user_id ? (
                                    <>
                                        <td className="p-4">
                                            <input 
                                                type="text" 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                                value={editUser.name}
                                                onChange={e => setEditUser({...editUser, name: e.target.value})}
                                            />
                                        </td>
                                        <td className="p-4">
                                            <input 
                                                type="text" 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                                value={editUser.role}
                                                onChange={e => setEditUser({...editUser, role: e.target.value})}
                                            />
                                        </td>
                                        <td className="p-4">
                                            <input 
                                                type="email" 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                                value={editUser.email}
                                                onChange={e => setEditUser({...editUser, email: e.target.value})}
                                            />
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button 
                                                    onClick={() => handleUpdate(user.user_id)}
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
                                                <div className="w-10 h-10 bg-purple-50 rounded-full flex items-center justify-center text-purple-600 font-bold text-sm">
                                                    {user.name.charAt(0).toUpperCase()}
                                                </div>
                                                <p className="font-bold text-gray-900 text-sm">{user.name}</p>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium">
                                                {user.role || 'User'}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-sm text-gray-600">{user.email || 'N/A'}</p>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => startEditing(user)}
                                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(user.user_id)}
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
                
                {users.length === 0 && (
                    <div className="p-12 text-center">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Users className="w-8 h-8 text-gray-300" />
                        </div>
                        <h3 className="text-gray-900 font-bold">No users found</h3>
                        <p className="text-gray-500 text-sm mt-1">Add staff members and technicians to start assigning work.</p>
                        <button 
                            onClick={() => setShowAddForm(true)}
                            className="mt-4 text-purple-600 font-semibold hover:text-purple-700 text-sm"
                        >
                            + Add new user
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserList;
