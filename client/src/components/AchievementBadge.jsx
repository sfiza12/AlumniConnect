import React from 'react';
import {
  Award,
  BookOpen,
  Users,
  Globe,
  Search,
  Star,
  Heart,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';

const sharedBadges = [
  {
    id: 'first-session',
    icon: Award,
    title: 'First Mentorship Session',
    description: 'Completed your very first mentorship session.',
    gradient: 'from-indigo-500 to-violet-500',
    glow: 'group-hover:shadow-indigo-500/25',
  },
  {
    id: 'active-learner',
    icon: BookOpen,
    title: 'Active Learner',
    description: 'Consistently engaged in learning activities.',
    gradient: 'from-emerald-500 to-teal-500',
    glow: 'group-hover:shadow-emerald-500/25',
  },
  {
    id: 'community-member',
    icon: Users,
    title: 'Community Member',
    description: 'An active and valued community participant.',
    gradient: 'from-sky-500 to-cyan-500',
    glow: 'group-hover:shadow-sky-500/25',
  },
  {
    id: 'networking-enthusiast',
    icon: Globe,
    title: 'Networking Enthusiast',
    description: 'Built a strong network of professional connections.',
    gradient: 'from-amber-500 to-orange-500',
    glow: 'group-hover:shadow-amber-500/25',
  },
  {
    id: 'knowledge-seeker',
    icon: Search,
    title: 'Knowledge Seeker',
    description: 'Explored diverse topics and expanded horizons.',
    gradient: 'from-rose-500 to-pink-500',
    glow: 'group-hover:shadow-rose-500/25',
  },
];

const alumniBadges = [
  {
    id: 'top-mentor',
    icon: Star,
    title: 'Top Mentor',
    description: 'Recognized as a top-rated mentor by students.',
    gradient: 'from-yellow-400 to-amber-500',
    glow: 'group-hover:shadow-yellow-500/25',
  },
  {
    id: 'community-contributor',
    icon: Heart,
    title: 'Community Contributor',
    description: 'Made meaningful contributions to the community.',
    gradient: 'from-fuchsia-500 to-purple-500',
    glow: 'group-hover:shadow-fuchsia-500/25',
  },
];

export function AchievementBadge({ icon: Icon, title, description, gradient, glow }) {
  return (
    <div
      className={`group relative flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-all duration-300 hover:border-white/20 hover:bg-white/[0.06] hover:shadow-lg ${glow}`}
    >
      <div
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${gradient} shadow-lg transition-transform duration-300 group-hover:scale-110`}
      >
        <Icon size={20} className="text-white" />
      </div>
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <p className="mt-0.5 text-xs leading-relaxed text-zinc-500">{description}</p>
      </div>
    </div>
  );
}

export function AchievementsSection({ userRole, achievements }) {
  const badges = achievements && achievements.length > 0
    ? achievements
    : [...sharedBadges, ...(userRole === 'alumni' ? alumniBadges : [])];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award size={18} className="text-indigo-400" />
          Achievements
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {badges.map((badge) => (
            <AchievementBadge key={badge.id} {...badge} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
