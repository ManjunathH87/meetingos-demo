import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Mic, ListTodo, BrainCircuit, Settings, LogOut, Plus } from 'lucide-react';
import { User } from '../types';

interface SidebarProps {
  user: User;
}

export const Sidebar: React.FC<SidebarProps> = ({ user }) => {
  const location = useLocation();
  
  const isActive = (path: string) => location.pathname === path 
    ? "bg-brand-teal/10 text-brand-teal border-r-4 border-brand-teal" 
    : "text-stone-500 hover:bg-stone-100 hover:text-stone-900";

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/" },
    { icon: Mic, label: "Meetings", path: "/meetings" },
    { icon: ListTodo, label: "Action Items", path: "/actions" },
    { icon: BrainCircuit, label: "Knowledge", path: "/knowledge" },
    { icon: Settings, label: "Settings", path: "/settings" },
  ];

  return (
    <aside className="w-64 bg-white border-r border-stone-200 flex flex-col h-full fixed left-0 top-0 z-30 hidden md:flex">
      <div className="p-6 flex items-center gap-2">
        <div className="w-8 h-8 bg-brand-teal rounded-lg flex items-center justify-center text-white font-bold text-lg">M</div>
        <span className="text-xl font-bold text-gray-900 tracking-tight">MeetingOS</span>
      </div>

      <div className="px-4 mb-6">
        <Link to="/record" className="w-full bg-brand-orange hover:bg-orange-600 text-white font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm">
          <Plus size={18} />
          <span>New Meeting</span>
        </Link>
      </div>

      <nav className="flex-1 px-0 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors ${isActive(item.path)}`}
          >
            <item.icon size={18} />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-stone-200">
        <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-stone-50 cursor-pointer transition-colors">
          <img src={user.avatarUrl} alt={user.name} className="w-9 h-9 rounded-full bg-stone-200" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
            <p className="text-xs text-stone-500 truncate">{user.role}</p>
          </div>
          <LogOut size={16} className="text-stone-400" />
        </div>
      </div>
    </aside>
  );
};