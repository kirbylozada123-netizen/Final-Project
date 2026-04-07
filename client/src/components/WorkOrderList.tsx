import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Search, Edit2, Trash2, X, Check, Briefcase } from 'lucide-react';

const WO_API_URL = 'http://localhost:5000/api/work-orders';
const ASSET_API_URL = 'http://localhost:5000/api/assets';
const USER_API_URL = 'http://localhost:5000/api/users';

const WorkOrderList = () => {
    const [orders, setOrders] = useState<any[]>([]);
    const [assets, setAssets] = useState<any[]>([]);
    const [users, setUsers] = useState<any[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editOrder, setEditOrder] = useState<any>(null);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newOrder, setNewOrder] = useState({
        asset_id: '',
        assigned_to: '',
        created_by: '',
        priority: 'Medium',
        status: 'Open',
        created_date: new Date().toISOString().split('T')[0]
    });

    const fetchData = async () => {
        try {
            const [woRes, assetRes, userRes] = await Promise.all([
                axios.get(WO_API_URL),
                axios.get(ASSET_API_URL),
                axios.get(USER_API_URL)
            ]);
            setOrders(woRes.data);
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
            const dataToSubmit = {
                ...newOrder,
                asset_id: newOrder.asset_id ? parseInt(newOrder.asset_id as string) : null,
                assigned_to: newOrder.assigned_to ? parseInt(newOrder.assigned_to as string) : null,
                created_by: newOrder.created_by ? parseInt(newOrder.created_by as string) : null
            };

            await axios.post(WO_API_URL, dataToSubmit);
            setNewOrder({
                asset_id: '',
                assigned_to: '',
                created_by: '',
                priority: 'Medium',
                status: 'Open',
                created_date: new Date().toISOString().split('T')[0]
            });
            setShowAddForm(false);
            fetchData();
        } catch (err) {
            console.error("Error adding work order:", err);
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this work order?')) {
            try {
                await axios.delete(`${WO_API_URL}/${id}`);
                fetchData();
            } catch (err) {
                console.error("Error deleting work order:", err);
            }
        }
    };

    const startEditing = (order: any) => {
        setEditingId(order.workorder_id);
        setEditOrder({ ...order });
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditOrder(null);
    };

    const handleUpdate = async (id: number) => {
        try {
            const dataToSubmit = {
                ...editOrder,
                asset_id: editOrder.asset_id ? parseInt(editOrder.asset_id as string) : null,
                assigned_to: editOrder.assigned_to ? parseInt(editOrder.assigned_to as string) : null,
                created_by: editOrder.created_by ? parseInt(editOrder.created_by as string) : null
            };
            await axios.put(`${WO_API_URL}/${id}`, dataToSubmit);
            setEditingId(null);
            setEditOrder(null);
            fetchData();
        } catch (err) {
            console.error("Error updating work order:", err);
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
                    <h2 className="text-2xl font-bold text-gray-900">Work Orders</h2>
                    <p className="text-sm text-gray-500 mt-1">Dispatch and track technical tasks and maintenance jobs.</p>
                </div>
                <button 
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700 transition-colors shadow-sm shadow-emerald-200"
                >
                    <Plus className="w-4 h-4" />
                    Create Order
                </button>
            </div>

            {showAddForm && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-in fade-in slide-in-from-top-4 duration-300">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">New Work Order</h3>
                    <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Asset</label>
                            <select 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newOrder.asset_id}
                                onChange={e => setNewOrder({...newOrder, asset_id: e.target.value})}
                                required
                            >
                                <option value="">Select Asset</option>
                                {assets.map(asset => (
                                    <option key={asset.asset_id} value={asset.asset_id}>{asset.asset_name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Assign To</label>
                            <select 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newOrder.assigned_to}
                                onChange={e => setNewOrder({...newOrder, assigned_to: e.target.value})}
                            >
                                <option value="">Select User</option>
                                {users.map(user => (
                                    <option key={user.user_id} value={user.user_id}>{user.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Priority</label>
                            <select 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newOrder.priority}
                                onChange={e => setNewOrder({...newOrder, priority: e.target.value})}
                            >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                                <option value="Urgent">Urgent</option>
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase">Created By</label>
                            <select 
                                className="w-full p-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={newOrder.created_by}
                                onChange={e => setNewOrder({...newOrder, created_by: e.target.value})}
                            >
                                <option value="">Select User</option>
                                {users.map(user => (
                                    <option key={user.user_id} value={user.user_id}>{user.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex items-end gap-2">
                            <button type="submit" className="flex-1 bg-emerald-600 text-white p-2 rounded-lg hover:bg-emerald-700 transition-all font-semibold text-sm">
                                Dispatch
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
                            placeholder="Filter work orders..." 
                            className="w-full pl-9 pr-4 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                        />
                    </div>
                </div>
                
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white border-b border-gray-100">
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Asset / ID</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Assigned To</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Priority</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {orders.map(order => (
                            <tr key={order.workorder_id} className="hover:bg-gray-50/50 transition-colors group">
                                {editingId === order.workorder_id ? (
                                    <>
                                        <td className="p-4">
                                            <select 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm"
                                                value={editOrder.asset_id}
                                                onChange={e => setEditOrder({...editOrder, asset_id: e.target.value})}
                                            >
                                                {assets.map(asset => (
                                                    <option key={asset.asset_id} value={asset.asset_id}>{asset.asset_name}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="p-4">
                                            <select 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm"
                                                value={editOrder.assigned_to}
                                                onChange={e => setEditOrder({...editOrder, assigned_to: e.target.value})}
                                            >
                                                {users.map(user => (
                                                    <option key={user.user_id} value={user.user_id}>{user.name}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="p-4">
                                            <select 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm"
                                                value={editOrder.priority}
                                                onChange={e => setEditOrder({...editOrder, priority: e.target.value})}
                                            >
                                                <option value="Low">Low</option>
                                                <option value="Medium">Medium</option>
                                                <option value="High">High</option>
                                                <option value="Urgent">Urgent</option>
                                            </select>
                                        </td>
                                        <td className="p-4">
                                            <select 
                                                className="w-full p-1.5 border border-blue-200 rounded text-sm"
                                                value={editOrder.status}
                                                onChange={e => setEditOrder({...editOrder, status: e.target.value})}
                                            >
                                                <option value="Open">Open</option>
                                                <option value="In Progress">In Progress</option>
                                                <option value="On Hold">On Hold</option>
                                                <option value="Completed">Completed</option>
                                            </select>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button 
                                                    onClick={() => handleUpdate(order.workorder_id)}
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
                                                <p className="font-bold text-gray-900 text-sm">{getAssetName(order.asset_id)}</p>
                                                <p className="text-xs text-gray-500 mt-0.5">WO-{order.workorder_id.toString().padStart(4, '0')}</p>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-sm text-gray-600">{getUserName(order.assigned_to)}</p>
                                        </td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                order.priority === 'Urgent' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                                                order.priority === 'High' ? 'bg-orange-50 text-orange-700 border border-orange-100' : 
                                                order.priority === 'Medium' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                                                'bg-gray-50 text-gray-700 border border-gray-100'
                                            }`}>
                                                {order.priority}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                order.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                                order.status === 'In Progress' ? 'bg-amber-50 text-amber-700 border border-amber-100' : 
                                                'bg-blue-50 text-blue-700 border border-blue-100'
                                            }`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => startEditing(order)}
                                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(order.workorder_id)}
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
                
                {orders.length === 0 && (
                    <div className="p-12 text-center">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Briefcase className="w-8 h-8 text-gray-300" />
                        </div>
                        <h3 className="text-gray-900 font-bold">No work orders</h3>
                        <p className="text-gray-500 text-sm mt-1">Dispatch new technical tasks to your team to get started.</p>
                        <button 
                            onClick={() => setShowAddForm(true)}
                            className="mt-4 text-emerald-600 font-semibold hover:text-emerald-700 text-sm"
                        >
                            + Create work order
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default WorkOrderList;
