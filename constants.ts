import { Meeting, MeetingStatus, ActionPriority, User, DashboardMetrics } from './types';

export const MOCK_USER: User = {
  id: 'u1',
  name: 'Alex Chen',
  role: 'Manager',
  avatarUrl: 'https://ui-avatars.com/api/?name=Alex+Chen&background=20808D&color=fff'
};

export const MOCK_METRICS: DashboardMetrics = {
  totalMeetings: 24,
  timeSavedHours: 47,
  actionCompletionRate: 85,
  activeProjects: 8
};

// Helper to get dynamic dates so the demo always looks "Live"
// This ensures "Yesterday" is always yesterday relative to when you run the app
const getRelativeDate = (daysOffset: number, hoursOffset: number = 0) => {
    const date = new Date();
    date.setDate(date.getDate() + daysOffset);
    date.setHours(date.getHours() + hoursOffset);
    return date.toISOString();
};

export const getInitialMeetings = (): Meeting[] => [
  {
    id: 'sync-1',
    title: 'Q4 Product Roadmap Review',
    date: getRelativeDate(-1, 0), // Yesterday same time
    durationMinutes: 45,
    participants: ['Alex Chen', 'Sarah Miller', 'David Kim'],
    status: MeetingStatus.COMPLETED,
    summary: 'The team agreed to prioritize the mobile app refresh for Q4. Budget allocation was approved for 2 new engineer hires. Marketing will launch the "Winter Campaign" on Nov 1st.',
    sentimentScore: 82,
    tags: ['Product', 'Strategy'],
    keyDecisions: [
      'Mobile App Refresh is top priority for Q4',
      'Budget approved for 2 backend engineers',
      'Winter Campaign launch date set to Nov 1st'
    ],
    actionItems: [
      {
        id: 'a1',
        description: 'Draft job descriptions for backend engineers',
        assignee: 'Sarah Miller',
        dueDate: getRelativeDate(2), // In 2 days
        priority: ActionPriority.HIGH,
        status: 'IN_PROGRESS',
        integrationSync: { tool: 'Linear', id: 'LIN-102', synced: true }
      },
      {
        id: 'a2',
        description: 'Finalize mockups for mobile home screen',
        assignee: 'David Kim',
        dueDate: getRelativeDate(4),
        priority: ActionPriority.MEDIUM,
        status: 'TODO'
      }
    ],
    transcript: [
      { speaker: 'Alex Chen', text: 'Okay, let\'s get started with the Q4 roadmap.', timestamp: 0 },
      { speaker: 'Sarah Miller', text: 'I think we really need to focus on the mobile experience.', timestamp: 15 },
      { speaker: 'David Kim', text: 'Agreed. The current app is lagging behind competitors.', timestamp: 22 },
      { speaker: 'Alex Chen', text: 'Alright, decision made. Mobile refresh is priority #1.', timestamp: 45 }
    ]
  },
  {
    id: 'sync-2',
    title: 'Weekly Engineering Sync',
    date: getRelativeDate(0, -3), // 3 hours ago
    durationMinutes: 30,
    participants: ['Alex Chen', 'Team'],
    status: MeetingStatus.COMPLETED,
    summary: 'Standard standup. Backend migration is 90% complete. No major blockers reported.',
    sentimentScore: 95,
    tags: ['Engineering', 'Weekly'],
    keyDecisions: ['Merge PR #402 by EOD'],
    actionItems: [],
    transcript: [
        { speaker: 'Alex Chen', text: 'How is the migration going?', timestamp: 0 },
        { speaker: 'Dev Team', text: '90% done. Just testing left.', timestamp: 10 }
    ]
  },
  {
    id: 'sync-3',
    title: 'Client Onboarding: Acme Corp',
    date: getRelativeDate(1, 2), // Tomorrow
    durationMinutes: 60,
    participants: ['Alex Chen', 'John Doe (Acme)'],
    status: MeetingStatus.SCHEDULED,
    actionItems: [],
    tags: ['Client', 'Sales']
  },
  {
    id: 'sync-4',
    title: 'Design Critique - Dashboard V2',
    date: getRelativeDate(0, -5), // 5 hours ago
    durationMinutes: 45,
    participants: ['Alex Chen', 'Fiona Art', 'David Kim'],
    status: MeetingStatus.PROCESSING,
    summary: 'Processing meeting recording...',
    actionItems: [],
    tags: ['Design', 'Product']
  }
];

export const SAMPLE_TRANSCRIPT = `
Alex: Welcome everyone to the Q3 retrospective.
Sarah: Thanks Alex. I think we did great on the launch.
David: Yes, but we missed the deadline for the analytics dashboard.
Alex: That's a fair point. Why did we miss it?
David: We had some unexpected API rate limits from the vendor.
Sarah: We should probably look for a new vendor for Q4.
Alex: Agreed. Sarah, can you research alternatives by next Friday?
Sarah: Sure, I'll take that on.
Alex: Also, we need to decide on the budget for the holiday party.
David: I propose $50 per person.
Alex: Sounds reasonable. Decision made: $50/head budget.
`;