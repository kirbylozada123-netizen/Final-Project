import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Zap, 
  Settings, 
  ClipboardCheck, 
  AlertTriangle, 
  Briefcase, 
  MapPin, 
  Users 
} from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { to: "/", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/assets", icon: Zap, label: "Assets" },
    { to: "/maintenance", icon: Settings, label: "Maintenance" },
    { to: "/inspections", icon: ClipboardCheck, label: "Inspections" },
    { to: "/faults", icon: AlertTriangle, label: "Faults" },
    { to: "/work-orders", icon: Briefcase, label: "Work Orders" },
    { to: "/locations", icon: MapPin, label: "Locations" },
    { to: "/users", icon: Users, label: "Users" },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col sticky top-0">
      <div className="p-6 border-b border-gray-200 flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <Zap className="text-white w-5 h-5" />
        </div>
        <h1 className="text-xl font-bold text-gray-800">AssetManager</h1>
      </div>
      
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
              ${isActive 
                ? 'bg-blue-50 text-blue-600 font-semibold shadow-sm shadow-blue-100/50' 
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}
            `}
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 border-t border-gray-200">
        <div className="bg-gray-50 rounded-xl p-4">
          <p className="text-sm font-medium text-gray-700">Need help?</p>
          <p className="text-xs text-gray-500 mt-1">Check the documentation or contact support.</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
