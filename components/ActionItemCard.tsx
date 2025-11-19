import React from 'react';
import { ActionItem, ActionPriority } from '../types';
import { CheckCircle, Circle, AlertCircle, Calendar, ExternalLink } from 'lucide-react';

interface ActionItemCardProps {
  item: ActionItem;
  onStatusChange: (id: string, newStatus: ActionItem['status']) => void;
}

export const ActionItemCard: React.FC<ActionItemCardProps> = ({ item, onStatusChange }) => {
  const priorityColors = {
    [ActionPriority.HIGH]: 'text-red-600 bg-red-50',
    [ActionPriority.MEDIUM]: 'text-orange-600 bg-orange-50',
    [ActionPriority.LOW]: 'text-blue-600 bg-blue-50',
  };

  const isDone = item.status === 'DONE';

  return (
    <div className={`flex items-start gap-4 p-4 bg-white rounded-lg border ${isDone ? 'border-stone-100 bg-stone-50' : 'border-stone-200'} transition-all`}>
      <button 
        onClick={() => onStatusChange(item.id, isDone ? 'TODO' : 'DONE')}
        className={`mt-1 flex-shrink-0 ${isDone ? 'text-brand-teal' : 'text-stone-300 hover:text-brand-teal'} transition-colors`}
      >
        {isDone ? <CheckCircle size={20} /> : <Circle size={20} />}
      </button>
      
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium text-gray-900 mb-1 ${isDone ? 'line-through text-stone-500' : ''}`}>
          {item.description}
        </p>
        
        <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500">
          <div className="flex items-center gap-1">
            <img 
              src={`https://ui-avatars.com/api/?name=${item.assignee}&background=random`} 
              alt={item.assignee} 
              className="w-5 h-5 rounded-full"
            />
            <span>{item.assignee}</span>
          </div>
          
          <span className="flex items-center gap-1">
            <Calendar size={12} />
            {new Date(item.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </span>

          <span className={`px-2 py-0.5 rounded-full font-medium ${priorityColors[item.priority]}`}>
            {item.priority}
          </span>

          {item.integrationSync && (
             <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
               <ExternalLink size={10} />
               {item.integrationSync.tool}
             </span>
          )}
        </div>
      </div>
    </div>
  );
};