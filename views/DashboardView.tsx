import React from 'react';
import { DashboardMetrics, Meeting } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Clock, CheckSquare, Zap, TrendingUp } from 'lucide-react';
import { Button } from '../components/Button';
import { Link } from 'react-router-dom';

interface DashboardViewProps {
  metrics: DashboardMetrics;
  meetings: Meeting[];
}

const KPICard = ({ title, value, icon: Icon, trend }: any) => (
  <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-sm">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 rounded-lg bg-brand-teal/10 text-brand-teal">
        <Icon size={24} />
      </div>
      <span className={`text-xs font-medium px-2 py-1 rounded-full ${trend > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
        {trend > 0 ? '+' : ''}{trend}%
      </span>
    </div>
    <p className="text-stone-500 text-sm font-medium mb-1">{title}</p>
    <h3 className="text-3xl font-bold text-gray-900">{value}</h3>
  </div>
);

export const DashboardView: React.FC<DashboardViewProps> = ({ metrics, meetings }) => {
  
  // Process data for charts
  const meetingsByDay = meetings.reduce((acc: any, m) => {
    const day = new Date(m.date).toLocaleDateString('en-US', { weekday: 'short' });
    acc[day] = (acc[day] || 0) + 1;
    return acc;
  }, {});
  
  const barData = Object.keys(meetingsByDay).map(day => ({ name: day, meetings: meetingsByDay[day] }));
  
  const sentimentData = [
    { name: 'Positive', value: 65, color: '#20808D' },
    { name: 'Neutral', value: 25, color: '#FCD34D' },
    { name: 'Negative', value: 10, color: '#EF4444' },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Team Overview</h1>
          <p className="text-stone-500">Here's what happened in your team this week.</p>
        </div>
        <div className="flex gap-3">
           <Link to="/record">
              <Button variant="primary">Start Meeting</Button>
           </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="Total Meetings" value={metrics.totalMeetings} icon={Clock} trend={12} />
        <KPICard title="Hours Saved (AI)" value={metrics.timeSavedHours} icon={Zap} trend={8} />
        <KPICard title="Action Completion" value={`${metrics.actionCompletionRate}%`} icon={CheckSquare} trend={5} />
        <KPICard title="Active Projects" value={metrics.activeProjects} icon={TrendingUp} trend={2} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-sm h-80">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Meeting Activity</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip 
                cursor={{fill: '#f5f5f4'}}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
              />
              <Bar dataKey="meetings" fill="#20808D" radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-sm h-80 flex flex-col">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Meeting Sentiment</h3>
          <div className="flex-1 flex items-center justify-center">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sentimentData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {sentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 text-sm text-stone-500">
            {sentimentData.map((d) => (
              <div key={d.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{backgroundColor: d.color}}></div>
                {d.name}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};