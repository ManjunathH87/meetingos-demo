export enum MeetingStatus {
  SCHEDULED = 'SCHEDULED',
  LIVE = 'LIVE',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED'
}

export enum ActionPriority {
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low'
}

export interface ActionItem {
  id: string;
  description: string;
  assignee: string;
  dueDate: string; // ISO date string
  priority: ActionPriority;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  integrationSync?: {
    tool: 'Jira' | 'Asana' | 'Linear';
    id: string;
    synced: boolean;
  };
}

export interface Meeting {
  id: string;
  title: string;
  date: string; // ISO date string
  durationMinutes: number;
  participants: string[];
  status: MeetingStatus;
  summary?: string;
  transcript?: Array<{
    speaker: string;
    text: string;
    timestamp: number;
  }>;
  actionItems: ActionItem[];
  keyDecisions?: string[];
  sentimentScore?: number; // 0-100
  tags?: string[];
}

export interface DashboardMetrics {
  totalMeetings: number;
  timeSavedHours: number;
  actionCompletionRate: number;
  activeProjects: number;
}

export interface User {
  id: string;
  name: string;
  role: 'Admin' | 'Manager' | 'Member';
  avatarUrl: string;
}