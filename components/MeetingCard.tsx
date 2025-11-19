import React from 'react';
import { Meeting, MeetingStatus } from '../types';
import { Calendar, Clock, Users, ArrowRight, CheckCircle2 } from 'lucide-react';

interface MeetingCardProps {
  meeting: Meeting;
  onClick: (id: string) => void;
}

export const MeetingCard: React.FC<MeetingCardProps> = ({ meeting, onClick }) => {
  const statusColors = {
    [MeetingStatus.COMPLETED]: 'bg-green-100 text-green-700',
    [MeetingStatus.SCHEDULED]: 'bg-blue-100 text-blue-700',
    [MeetingStatus.LIVE]: 'bg-red-100 text-red-700 animate-pulse',
    [MeetingStatus.PROCESSING]: 'bg-yellow-100 text-yellow-700',
  };

  return (
    <div 
      onClick={() => onClick(meeting.id)}
      className="bg-white rounded-xl border border-stone-200 p-5 hover:shadow-lg transition-shadow cursor-pointer group"
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[meeting.status]}`}>
            {meeting.status}
          </span>
          <span className="text-stone-400 text-xs flex items-center gap-1">
            <Calendar size={12} /> {new Date(meeting.date).toLocaleDateString()}
          </span>
        </div>
        {meeting.actionItems.length > 0 && (
          <div className="flex items-center gap-1 text-xs font-medium text-brand-teal bg-teal-50 px-2 py-1 rounded">
            <CheckCircle2 size={12} />
            {meeting.actionItems.filter(a => a.status === 'DONE').length}/{meeting.actionItems.length} Actions
          </div>
        )}
      </div>

      <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-brand-teal transition-colors">
        {meeting.title}
      </h3>

      <p className="text-stone-600 text-sm line-clamp-2 mb-4 h-10">
        {meeting.summary || "No summary available."}
      </p>

      <div className="flex items-center justify-between text-xs text-stone-500 border-t border-stone-100 pt-3">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <Clock size={14} /> {meeting.durationMinutes}m
          </span>
          <span className="flex items-center gap-1">
            <Users size={14} /> {meeting.participants.length}
          </span>
        </div>
        <div className="flex -space-x-2">
             {meeting.participants.slice(0,3).map((p, i) => (
               <div key={i} className="w-6 h-6 rounded-full bg-stone-200 border-2 border-white flex items-center justify-center text-[10px] font-bold text-stone-600" title={p}>
                 {p.charAt(0)}
               </div>
             ))}
             {meeting.participants.length > 3 && (
               <div className="w-6 h-6 rounded-full bg-stone-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-stone-500">
                 +{meeting.participants.length - 3}
               </div>
             )}
        </div>
      </div>
    </div>
  );
};