import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useParams, useNavigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './views/DashboardView';
import { MeetingDetailView } from './views/MeetingDetailView';
import { RecordMeetingView } from './views/RecordMeetingView';
import { KnowledgeBaseView } from './views/KnowledgeBaseView';
import { MOCK_USER, getInitialMeetings, MOCK_METRICS } from './constants';
import { Meeting, ActionItem, MeetingStatus } from './types';
import { MeetingCard } from './components/MeetingCard';
import { Search, Filter, Calendar as CalendarIcon, RefreshCw, Zap } from 'lucide-react';
import { Button } from './components/Button';

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

function AppContent() {
  // Initialize state from localStorage or fallback to dynamic initial data
  const [meetings, setMeetings] = useState<Meeting[]>(() => {
    const saved = localStorage.getItem('meetingos_data');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to load data", e);
      }
    }
    return getInitialMeetings();
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState<Date | null>(null);

  // Persist changes
  useEffect(() => {
    localStorage.setItem('meetingos_data', JSON.stringify(meetings));
  }, [meetings]);

  // Real-time: Auto-update statuses based on current time
  useEffect(() => {
    const interval = setInterval(() => {
      setMeetings(currentMeetings => {
        const now = new Date();
        let hasChanges = false;
        
        const updated = currentMeetings.map(m => {
          const meetingTime = new Date(m.date);
          const endTime = new Date(meetingTime.getTime() + m.durationMinutes * 60000);
          
          // Check if meeting should be LIVE
          if (m.status === MeetingStatus.SCHEDULED && now >= meetingTime && now < endTime) {
            hasChanges = true;
            return { ...m, status: MeetingStatus.LIVE };
          }
          // Check if meeting should be COMPLETED
          if ((m.status === MeetingStatus.LIVE || m.status === MeetingStatus.SCHEDULED) && now >= endTime) {
            hasChanges = true;
            return { ...m, status: MeetingStatus.COMPLETED };
          }
          return m;
        });

        return hasChanges ? updated : currentMeetings;
      });
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, []);

  const handleAddMeeting = (newMeeting: Meeting) => {
    setMeetings(prev => [newMeeting, ...prev]);
  };

  const handleSyncCalendar = useCallback(() => {
    setIsSyncing(true);
    
    // Simulate a realistic API delay
    setTimeout(() => {
      const now = new Date();
      
      // Generate realistic "Live" data relative to NOW
      const newEvents: Meeting[] = [
        {
          id: `cal-${Date.now()}-1`,
          title: 'Urgent: Production Incident Response',
          date: new Date(now.getTime() - 10 * 60000).toISOString(), // Started 10 mins ago
          durationMinutes: 45,
          participants: ['Alex Chen', 'DevOps Team', 'Sarah Miller'],
          status: MeetingStatus.LIVE,
          summary: 'Ongoing incident response meeting. Investigating latency spikes in the US-East region.',
          actionItems: [],
          tags: ['Incident', 'Urgent']
        },
        {
          id: `cal-${Date.now()}-2`,
          title: 'Q4 Marketing Budget Finalization',
          date: new Date(now.getTime() + 60 * 60000).toISOString(), // Starts in 1 hour
          durationMinutes: 60,
          participants: ['Alex Chen', 'CMO', 'Finance Team'],
          status: MeetingStatus.SCHEDULED,
          actionItems: [],
          tags: ['Budget', 'Marketing']
        },
        {
          id: `cal-${Date.now()}-3`,
          title: '1:1 Sync with Sarah',
          date: new Date(now.getTime() + 180 * 60000).toISOString(), // Starts in 3 hours
          durationMinutes: 30,
          participants: ['Alex Chen', 'Sarah Miller'],
          status: MeetingStatus.SCHEDULED,
          actionItems: [],
          tags: ['1:1', 'Team']
        }
      ];

      setMeetings(prev => {
        // Keep existing manual meetings, merge new calendar events
        // Remove old simulated calendar events to prevent duplicates if needed, or just prepend
        const existingIds = new Set(prev.map(m => m.id));
        const uniqueNewEvents = newEvents.filter(e => !existingIds.has(e.id));
        
        const combined = [...uniqueNewEvents, ...prev];
        // Sort by date descending
        return combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      });
      
      setIsSyncing(false);
      setLastSynced(new Date());
    }, 2000);
  }, []);

  // Run sync on first load if empty to ensure data feels fresh
  useEffect(() => {
    if (meetings.length === 0) {
      handleSyncCalendar();
    }
  }, [handleSyncCalendar, meetings.length]);

  return (
    <div className="min-h-screen bg-[#F5F5F4] font-sans text-brand-dark flex">
      <Sidebar user={MOCK_USER} />
      
      <main className="flex-1 md:ml-64 min-h-screen relative">
          <div className="p-4 md:p-8 max-w-7xl mx-auto">
          <Routes>
            <Route path="/" element={<DashboardView metrics={MOCK_METRICS} meetings={meetings} />} />
            <Route 
              path="/meetings" 
              element={
                <MeetingsList 
                  meetings={meetings} 
                  searchQuery={searchQuery} 
                  setSearchQuery={setSearchQuery}
                  isSyncing={isSyncing}
                  onSync={handleSyncCalendar}
                  lastSynced={lastSynced}
                />
              } 
            />
            <Route path="/meetings/:id" element={<MeetingDetailWrapper meetings={meetings} />} />
            <Route path="/record" element={<RecordMeetingView onMeetingCreated={handleAddMeeting} />} />
            <Route path="/knowledge" element={<KnowledgeBaseView meetings={meetings} />} />
            <Route path="/actions" element={<ActionItemsView meetings={meetings} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

// Extracted Components for cleaner render cycle

const MeetingsList = ({ meetings, searchQuery, setSearchQuery, isSyncing, onSync, lastSynced }: any) => {
  const filtered = meetings.filter((m: Meeting) => 
    m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.participants.some(p => p.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="animate-fadeIn space-y-6 pb-20">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meetings</h1>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-stone-500 text-sm">
              {meetings.length} events synced from Google Calendar
            </p>
            {lastSynced && (
              <span className="text-xs text-stone-400 flex items-center gap-1">
                • Last updated {lastSynced.toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
          <div className="relative flex-grow md:flex-grow-0">
            <input 
              type="text" 
              placeholder="Search meetings..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-stone-200 rounded-lg focus:ring-2 focus:ring-brand-teal focus:outline-none w-full md:w-64 text-sm"
            />
            <Search className="absolute left-3 top-2.5 text-stone-400" size={16} />
          </div>
          <div className="flex gap-2">
            <Button 
              variant={isSyncing ? 'secondary' : 'primary'} 
              onClick={onSync}
              disabled={isSyncing}
              className="whitespace-nowrap flex-1 md:flex-none"
            >
              <RefreshCw size={16} className={`mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
              {isSyncing ? 'Syncing...' : 'Sync Calendar'}
            </Button>
            <button className="p-2 border border-stone-200 rounded-lg hover:bg-stone-50 text-stone-500 bg-white">
              <Filter size={18} />
            </button>
          </div>
        </div>
      </div>
      
      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-stone-200 border-dashed">
            <CalendarIcon size={48} className="mx-auto text-stone-300 mb-4" />
            <h3 className="text-lg font-medium text-stone-900">No meetings found</h3>
            <p className="text-stone-500 mb-6">Try syncing your calendar or record a new meeting.</p>
            <Button onClick={onSync} variant="outline">Sync Now</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((m: Meeting) => (
            <Link key={m.id} to={`/meetings/${m.id}`} className="block no-underline focus:outline-none focus:ring-2 focus:ring-brand-teal rounded-xl">
                <MeetingCard meeting={m} onClick={() => {}} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

const MeetingDetailWrapper = ({ meetings }: { meetings: Meeting[] }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const meeting = meetings.find(m => m.id === id);
  
  if (!meeting) return (
      <div className="flex flex-col items-center justify-center h-96 animate-fadeIn">
          <p className="text-lg text-stone-500 mb-4">Meeting not found</p>
          <Button onClick={() => navigate('/meetings')}>Return to List</Button>
      </div>
  );
  
  return <MeetingDetailView meeting={meeting} onBack={() => navigate('/meetings')} />;
};

const ActionItemsView = ({ meetings }: { meetings: Meeting[] }) => {
    const allActions = meetings.flatMap(m => m.actionItems.map(a => ({...a, meetingTitle: m.title})));
    return (
        <div className="animate-fadeIn pb-20">
            <div className="flex justify-between items-center mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Action Items</h1>
                  <p className="text-stone-500 text-sm mt-1">{allActions.filter(a => a.status !== 'DONE').length} pending items across all meetings</p>
                </div>
                <Button variant="outline" size="sm">Export to Jira</Button>
            </div>
            <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-stone-200">
                      <thead className="bg-stone-50">
                          <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Task</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Assignee</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Priority</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Due Date</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Status</th>
                          </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-stone-200">
                          {allActions.map((action, i) => (
                              <tr key={i} className="hover:bg-stone-50 transition-colors">
                                  <td className="px-6 py-4">
                                      <div className="text-sm font-medium text-gray-900">{action.description}</div>
                                      <div className="text-xs text-stone-500 mt-0.5">from {action.meetingTitle}</div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-stone-500">
                                      <div className="flex items-center gap-2">
                                          <div className="w-6 h-6 rounded-full bg-brand-teal/10 text-brand-teal flex items-center justify-center text-xs font-bold">
                                              {action.assignee.charAt(0)}
                                          </div>
                                          {action.assignee}
                                      </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-stone-500">
                                      <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                          action.priority === 'High' ? 'bg-red-100 text-red-800' : 
                                          action.priority === 'Medium' ? 'bg-orange-100 text-orange-800' :
                                          'bg-blue-100 text-blue-800'
                                      }`}>
                                          {action.priority}
                                      </span>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-stone-500">{new Date(action.dueDate).toLocaleDateString()}</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-stone-500">
                                      <span className={`flex items-center gap-1.5 ${action.status === 'DONE' ? 'text-green-600' : 'text-stone-500'}`}>
                                          {action.status === 'DONE' ? 'Completed' : 'Pending'}
                                      </span>
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
                </div>
                {allActions.length === 0 && (
                    <div className="p-12 text-center text-stone-500">
                        No action items found across your meetings.
                    </div>
                )}
            </div>
        </div>
    )
}

export default App;