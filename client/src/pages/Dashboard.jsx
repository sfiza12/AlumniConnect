import React from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  BadgeCheck,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Flame,
  MessageSquarePlus,
  Sparkles,
  TrendingUp,
  Users2,
  UsersRound
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { SectionHeader } from '../components/SectionHeader';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { initials, formatDateTime } from '../lib/utils';
import FeaturedAlumni from '../components/FeaturedAlumni';

// ─── Colour palette for charts ────────────────────────────────────────────────
const palette = ['#818cf8', '#38bdf8', '#34d399', '#fbbf24', '#fb7185'];

// ─── Status colour map ────────────────────────────────────────────────────────
function statusStyle(status) {
  const map = {
    confirmed: 'text-emerald-400 bg-emerald-500/10 border-emerald-400/20',
    pending: 'text-amber-400 bg-amber-500/10 border-amber-400/20',
    declined: 'text-rose-400 bg-rose-500/10 border-rose-400/20'
  };
  return map[status] || 'text-zinc-400 bg-zinc-800 border-zinc-700';
}

// ─── Animated card wrapper ─────────────────────────────────────────────────────
function AnimCard({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Custom tooltip for recharts ──────────────────────────────────────────────
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-sm shadow-xl">
      <p className="font-medium text-white">{label}</p>
      <p className="text-indigo-300">{payload[0].value} sessions</p>
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────
export function Dashboard({ stats }) {
  if (!stats) return null;

  const {
    metrics,
    topMentors = [],
    trendingDomains = [],
    upcomingSessions = [],
    activityFeed = [],
    recentlyActiveAlumni = []
  } = stats;

  const metricCards = [
    {
      label: 'Total alumni',
      value: metrics.total_alumni,
      Icon: UsersRound,
      color: 'indigo',
      bar: 'bg-indigo-400'
    },
    {
      label: 'Active mentors',
      value: metrics.active_mentors,
      Icon: BadgeCheck,
      color: 'emerald',
      bar: 'bg-emerald-400'
    },
    {
      label: 'Sessions completed',
      value: metrics.total_sessions,
      Icon: CheckCircle2,
      color: 'sky',
      bar: 'bg-sky-400'
    },
    {
      label: 'Total connections',
      value: metrics.total_connections,
      Icon: Users2,
      color: 'violet',
      bar: 'bg-violet-400'
    }
  ];

  const iconBg = {
    indigo: 'bg-indigo-500/10 text-indigo-300',
    emerald: 'bg-emerald-500/10 text-emerald-300',
    sky: 'bg-sky-500/10 text-sky-300',
    violet: 'bg-violet-500/10 text-violet-300'
  };

  return (
    <div className="space-y-6 pb-8">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <SectionHeader
        eyebrow="community"
        title="Mentorship Dashboard"
        description="Live activity across the mentorship network — connections, sessions, trending expertise, and upcoming meetings."
      />

      {/* ── Metric cards ────────────────────────────────────────────────── */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metricCards.map(({ label, value, Icon, color, bar }, index) => (
          <AnimCard key={label} delay={index * 0.05}>
            <Card className="overflow-hidden p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-zinc-500">{label}</p>
                <div className={`grid h-10 w-10 place-items-center rounded-2xl ${iconBg[color]}`}>
                  <Icon size={19} />
                </div>
              </div>
              <p className="mt-4 text-3xl font-semibold tracking-tight text-white">{value ?? 0}</p>
              <div className="mt-4 h-1 rounded-full bg-white/[0.06]">
                <div className={`h-1 w-2/3 rounded-full ${bar}`} />
              </div>
            </Card>
          </AnimCard>
        ))}
      </div>

      {/* ── Trending domains + Upcoming sessions ────────────────────────── */}
      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        {/* Trending domains bar chart */}
        <AnimCard delay={0.2}>
          <Card>
            <CardHeader className="flex flex-row items-center gap-2">
              <Flame size={17} className="text-amber-400" />
              <CardTitle>Trending mentorship domains</CardTitle>
            </CardHeader>
            <CardContent className="h-72">
              {trendingDomains.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trendingDomains} margin={{ left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="domain_name" stroke="#52525b" fontSize={11} tick={{ fill: '#71717a' }} />
                    <YAxis stroke="#52525b" fontSize={11} tick={{ fill: '#71717a' }} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="request_count" name="sessions" radius={[8, 8, 0, 0]}>
                      {trendingDomains.map((entry, index) => (
                        <Cell key={entry.domain_name} fill={palette[index % palette.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyFill icon={TrendingUp} label="Domain activity will appear as sessions are booked" />
              )}
            </CardContent>
          </Card>
        </AnimCard>

        {/* Upcoming sessions */}
        <AnimCard delay={0.25}>
          <Card>
            <CardHeader className="flex flex-row items-center gap-2">
              <CalendarClock size={17} className="text-sky-400" />
              <CardTitle>Upcoming sessions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingSessions.length ? upcomingSessions.map((session) => (
                <div key={session.session_id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">{session.mentor_name}</p>
                      <p className="truncate text-xs text-zinc-500">{session.company} · {session.mentor_role}</p>
                    </div>
                    <Badge tone="indigo">{session.session_type || 'Mentorship'}</Badge>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-xs text-zinc-500">
                    <Clock3 size={13} />
                    {formatDateTime(session.scheduled_at)} · {session.mode}
                  </div>
                  {session.goal && (
                    <p className="mt-2 line-clamp-1 text-xs text-zinc-500 italic">"{session.goal}"</p>
                  )}
                </div>
              )) : (
                <EmptyFill icon={CalendarClock} label="No upcoming sessions scheduled yet" />
              )}
            </CardContent>
          </Card>
        </AnimCard>
      </div>

      {/* ── Activity feed + Mentor spotlight ────────────────────────────── */}
      <div className="grid gap-5 xl:grid-cols-2">
        {/* Mentorship activity feed */}
        <AnimCard delay={0.3}>
          <Card>
            <CardHeader className="flex flex-row items-center gap-2">
              <Activity size={17} className="text-indigo-400" />
              <CardTitle>Mentorship activity feed</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {activityFeed.length ? activityFeed.map((item) => (
                <div
                  key={item.request_id}
                  className="flex items-start gap-3 rounded-2xl bg-white/[0.03] p-3 transition hover:bg-white/[0.05]"
                >
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-500/30 to-violet-500/20 text-xs font-bold text-white">
                    {initials(item.student_name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-zinc-200">
                      <span className="font-medium text-white">{item.student_name}</span>
                      {' '}requested{' '}
                      <span className="font-medium text-indigo-300">{item.mentor_name}</span>
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-zinc-500 italic">"{item.goal}"</p>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize ${statusStyle(item.status)}`}>
                    {item.status}
                  </span>
                </div>
              )) : (
                <EmptyFill icon={Activity} label="Mentorship interactions will appear here" />
              )}
            </CardContent>
          </Card>
        </AnimCard>

        {/* Mentor spotlight / leaderboard */}
        <AnimCard delay={0.35}>
          <Card>
            <CardHeader className="flex flex-row items-center gap-2">
              <Sparkles size={17} className="text-amber-400" />
              <CardTitle>Mentor spotlight</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {topMentors.length ? topMentors.map((mentor, index) => (
                <div key={mentor.alumni_id} className="flex items-center gap-3 rounded-2xl bg-white/[0.04] p-3 transition hover:bg-white/[0.06]">
                  <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-bold text-white ${index === 0 ? 'bg-amber-500/30 text-amber-200' :
                      index === 1 ? 'bg-zinc-400/20 text-zinc-200' :
                        'bg-amber-700/20 text-amber-700'
                    }`}>
                    {index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-medium text-white">{mentor.name}</p>
                      {mentor.is_accepting_sessions && (
                        <span className="shrink-0 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-medium text-emerald-300">Open</span>
                      )}
                    </div>
                    <p className="truncate text-xs text-zinc-500">{mentor.company}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-white">{mentor.avg_rating ? `${mentor.avg_rating}★` : 'New'}</p>
                    <p className="text-xs text-zinc-600">{mentor.session_count} sessions</p>
                  </div>
                </div>
              )) : (
                <EmptyFill icon={Sparkles} label="Mentor rankings will appear after sessions" />
              )}
            </CardContent>
          </Card>
        </AnimCard>
      </div>

      <AnimCard delay={0.4}>
        <FeaturedAlumni />
      </AnimCard>

      {/* ── Recently active alumni ───────────────────────────────────────── */}
      <AnimCard delay={0.45}>
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <BookOpen size={17} className="text-violet-400" />
            <CardTitle>Recently active alumni</CardTitle>
          </CardHeader>
          <CardContent>
            {recentlyActiveAlumni.length ? (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {recentlyActiveAlumni.map((alumni, index) => (
                  <motion.div
                    key={alumni.alumni_id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + index * 0.06 }}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-indigo-400/30 hover:bg-zinc-900/60"
                  >
                    <div className="flex items-center gap-3">
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-400/80 to-violet-500/80 text-sm font-bold text-white shadow-lg shadow-indigo-950/30">
                        {initials(alumni.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-white">{alumni.name}</p>
                        <p className="truncate text-xs text-zinc-500">{alumni.company}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {alumni.domains.slice(0, 2).map((d) => (
                        <Badge key={d}>{d}</Badge>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-zinc-600">
                      <span>{alumni.session_count} sessions</span>
                      <span className={alumni.is_accepting_sessions ? 'text-emerald-400' : 'text-zinc-600'}>
                        {alumni.is_accepting_sessions ? '● Open' : '● Closed'}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <EmptyFill icon={MessageSquarePlus} label="Alumni who have engaged recently will appear here" />
            )}
          </CardContent>
        </Card>
      </AnimCard>

      {/* ── Community insights banner ────────────────────────────────────── */}
      <AnimCard delay={0.45}>
        <div className="relative overflow-hidden rounded-3xl border border-indigo-400/20 bg-gradient-to-r from-indigo-950/60 via-violet-950/40 to-indigo-950/60 p-6">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(99,102,241,0.15),transparent_60%)]" />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Badge tone="indigo"><Sparkles size={12} /> Community milestone</Badge>
              <h3 className="mt-3 text-xl font-semibold text-white">
                {metrics.total_sessions > 0
                  ? `${metrics.total_sessions} mentorship session${metrics.total_sessions !== 1 ? 's' : ''} completed`
                  : 'Your mentorship journey starts here'}
              </h3>
              <p className="mt-1 text-sm text-zinc-400">
                {metrics.active_mentors} verified mentors are actively helping students grow.
                {' '}Join the network and accelerate your learning.
              </p>
            </div>
            <div className="flex shrink-0 gap-4 text-center">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-3">
                <p className="text-2xl font-bold text-white">{metrics.total_alumni}</p>
                <p className="text-xs text-zinc-500">Alumni</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-3">
                <p className="text-2xl font-bold text-indigo-300">{metrics.total_connections}</p>
                <p className="text-xs text-zinc-500">Connections</p>
              </div>
            </div>
          </div>
        </div>
      </AnimCard>
    </div>
  );
}

// ─── Empty placeholder component ──────────────────────────────────────────────
function EmptyFill({ icon: Icon, label }) {
  return (
    <div className="flex h-44 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/10 text-center">
      <Icon size={22} className="text-zinc-700" />
      <p className="max-w-[200px] text-xs text-zinc-600">{label}</p>
    </div>
  );
}
