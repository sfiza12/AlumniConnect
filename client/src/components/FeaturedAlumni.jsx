import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { initials } from '../lib/utils';

function FeaturedAlumniCard({ alumni }) {
  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-transform hover:scale-105 hover:shadow-lg">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-400/80 to-violet-500/80 text-sm font-bold text-white">
              {initials(alumni.name)}
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium text-white">{alumni.name}</p>
              <p className="truncate text-xs text-zinc-500">{alumni.company}</p>
            </div>
          </div>
          <div className="text-right">
            {alumni.is_mentor && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">Mentor</span>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {alumni.expertise.slice(0, 3).map((e) => (
            <Badge key={e} tone="indigo">{e}</Badge>
          ))}
        </div>

        <p className="mt-3 line-clamp-2 text-sm text-zinc-300 italic">"{alumni.quote}"</p>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-1 text-sm font-medium text-indigo-200 transition hover:bg-indigo-500/6">View Profile</button>
        <div className="text-xs text-zinc-500">{alumni.location}</div>
      </div>
    </div>
  );
}

export default function FeaturedAlumni() {
  const featured = [
    {
      alumni_id: 'a1',
      name: 'Priya Menon',
      company: 'ByteWave Inc.',
      expertise: ['Frontend', 'React', 'UI/UX'],
      quote: 'Always build projects before chasing certificates.',
      is_mentor: true,
      location: 'San Francisco, CA'
    },
    {
      alumni_id: 'a2',
      name: 'Carlos Rivera',
      company: 'DataSense Labs',
      expertise: ['Data Science', 'ML', 'Python'],
      quote: 'Start small — iterate and measure.',
      is_mentor: true,
      location: 'Austin, TX'
    },
    {
      alumni_id: 'a3',
      name: 'Aisha Khan',
      company: 'CloudGrid',
      expertise: ['DevOps', 'Cloud', 'SRE'],
      quote: 'Automate the boring stuff and document decisions.',
      is_mentor: true,
      location: 'Toronto, ON'
    },
    {
      alumni_id: 'a4',
      name: 'Michael Chen',
      company: 'NeoFin',
      expertise: ['Backend', 'Go', 'Systems'],
      quote: 'Design systems for humans first.',
      is_mentor: true,
      location: 'New York, NY'
    }
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2">
        <CardTitle>Featured Alumni</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((f) => (
            <FeaturedAlumniCard key={f.alumni_id} alumni={f} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
