import {
  CalendarClock,
  LayoutDashboard,
  MessageCircle,
  MessageSquarePlus,
  Search,
  Table2,
  UserRound
} from 'lucide-react';

export const sessionTypes = [
  'Career Guidance',
  'DSA',
  'Mock Interview',
  'Resume Review',
  'Project Review',
  'Casual Doubt'
];

export const meetingModes = [
  'Google Meet',
  'Zoom',
  'Microsoft Teams',
  'Other',
  'In-person'
];

export const navItems = [
  { id: 'mentors', label: 'Find Mentors', icon: Search },
  { id: 'messages', label: 'Messages', icon: MessageCircle },
  { id: 'sessions', label: 'My Sessions', icon: CalendarClock },
  { id: 'requests', label: 'Requests', icon: MessageSquarePlus },
  { id: 'directory', label: 'Directory', icon: Table2 },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile', icon: UserRound }
];
