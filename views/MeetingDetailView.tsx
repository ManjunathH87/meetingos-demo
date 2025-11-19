import React, { useState } from 'react';
import { Meeting, MeetingStatus, ActionItem } from '../types';
import { Calendar, Clock, Users, Download, Share2, MessageSquare, CheckSquare, Brain, ArrowLeft } from 'lucide-react';
import { Button } from '../components/Button';
import { ActionItemCard } from '../components/ActionItemCard';
import { Link } from 'react-router-dom';

interface MeetingDetailViewProps {
  meeting: Meeting;
  onBack: () => void;
}

export const MeetingDetailView: React.FC<MeetingDetailViewProps> = ({ meeting, onBack }) => {
  const [activeTab, setActiveTab] = useState<'summary' | 'transcript' | 'actions'>('summary');

  // Mock handlers
  const handleActionUpdate = (id: string, status: any) => {
    console.log("Update action", id, status);
  };

  if (!meeting) return <div>Meeting not found</div>;

  return (
    <div className="max-w-5xl mx-auto animate-fadeIn pb-20">
      {/* Header */}
      <div className="mb-6">
        <Link to="/meetings" className="inline-flex items-center text-stone-500 hover:text-brand-teal mb-4 transition-colors">
          <ArrowLeft size={16} className="mr-1" /> Back to Meetings
        </Link>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-gray-900">{meeting.title}</h1>
              <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                {meeting.status}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-stone-500 text-sm">
              <span className="flex items-center gap-1"><Calendar size={14}/> {new Date(meeting.date).toLocaleString()}</span>
              <span className="flex items-center gap-1"><Clock size={14}/> {meeting.durationMinutes} min</span>
              <span className="flex items-center gap-1"><Users size={14}/> {meeting.participants.join(', ')}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm"><Share2 size={16} className="mr-2"/> Share</Button>
            <Button variant="outline" size="sm"><Download size={16} className="mr-2"/> Export</Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-stone-200 mb-8">
        <nav className="flex gap-8">
          {[
            { id: 'summary', label: 'AI Summary', icon: Brain },
            { id: 'transcript', label: 'Transcript', icon: MessageSquare },
            { id: 'actions', label: `Action Items (${meeting.actionItems.length})`, icon: CheckSquare },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-4 px-1 flex items-center gap-2 font-medium text-sm transition-colors border-b-2 ${
                activeTab === tab.id 
                  ? 'border-brand-teal text-brand-teal' 
                  : 'border-transparent text-stone-500 hover:text-stone-700'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm min-h-[400px]">
        {activeTab === 'summary' && (
          <div className="p-8 space-y-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Executive Summary</h3>
              <p className="text-stone-700 leading-relaxed">{meeting.summary}</p>
            </div>
            
            {meeting.keyDecisions && (
              <div className="bg-amber-50 rounded-lg p-6 border border-amber-100">
                <h3 className="text-lg font-semibold text-amber-900 mb-4 flex items-center gap-2">
                  <span className="bg-amber-200 text-amber-800 p-1 rounded">Key Decisions</span>
                </h3>
                <ul className="space-y-3">
                  {meeting.keyDecisions.map((d, i) => (
                    <li key={i} className="flex items-start gap-3 text-amber-900">
                      <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0"></div>
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Sentiment Analysis</h3>
              <div className="flex items-center gap-4">
                <div className="w-full bg-stone-100 rounded-full h-4 overflow-hidden max-w-md">
                  <div 
                    className="bg-gradient-to-r from-red-400 via-yellow-400 to-green-500 h-full transition-all duration-1000" 
                    style={{ width: `${meeting.sentimentScore || 50}%` }}
                  ></div>
                </div>
                <span className="font-bold text-stone-700">{meeting.sentimentScore}/100</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'transcript' && (
          <div className="p-0 divide-y divide-stone-100">
             {meeting.transcript && meeting.transcript.length > 0 ? (
               meeting.transcript.map((turn, i) => (
                 <div key={i} className="p-6 hover:bg-stone-50 transition-colors flex gap-4">
                   <div className="w-10 flex-shrink-0">
                     <div className="w-8 h-8 rounded-full bg-brand-teal/10 text-brand-teal flex items-center justify-center text-xs font-bold">
                       {turn.speaker.charAt(0)}
                     </div>
                   </div>
                   <div>
                     <div className="flex items-center gap-2 mb-1">
                       <span className="font-semibold text-sm text-gray-900">{turn.speaker}</span>
                       <span className="text-xs text-stone-400">{new Date(turn.timestamp * 1000).toISOString().substr(14, 5)}</span>
                     </div>
                     <p className="text-stone-700 leading-relaxed text-sm">{turn.text}</p>
                   </div>
                 </div>
               ))
             ) : (
               <div className="p-12 text-center text-stone-500">
                 <MessageSquare size={48} className="mx-auto mb-4 opacity-20" />
                 <p>No transcript available for this meeting.</p>
               </div>
             )}
          </div>
        )}

        {activeTab === 'actions' && (
          <div className="p-6 bg-stone-50 h-full rounded-xl">
            <div className="space-y-3">
              {meeting.actionItems.map(item => (
                <ActionItemCard key={item.id} item={item} onStatusChange={handleActionUpdate} />
              ))}
              {meeting.actionItems.length === 0 && (
                <div className="text-center py-12 text-stone-500">
                  No action items detected.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};