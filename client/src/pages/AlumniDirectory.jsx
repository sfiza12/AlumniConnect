import React from 'react';
import { ArrowDownUp, BadgeCheck, Search } from 'lucide-react';
import { initials } from '../lib/utils';
import { SectionHeader } from '../components/SectionHeader';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input, Select } from '../components/ui/form';

export function AlumniDirectory({ alumni, onToggle }) {
  const [query, setQuery] = React.useState('');
  const [verification, setVerification] = React.useState('all');
  const [sortBy, setSortBy] = React.useState('name');

  const filtered = alumni
    .filter((person) => {
      const text = `${person.name} ${person.company} ${person.role} ${person.domains?.join(' ')}`.toLowerCase();
      return (
        (!query || text.includes(query.toLowerCase())) &&
        (verification === 'all' || String(Boolean(person.is_verified)) === verification)
      );
    })
    .sort((a, b) => String(a[sortBy] || '').localeCompare(String(b[sortBy] || '')));

  return (
    <>
      <SectionHeader eyebrow="directory" title="Alumni Directory" description="A searchable verification workspace for alumni mentors and their domains." />
      <Card className="mb-5 p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_220px_220px]">
          <div className="relative">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <Input className="pl-10" placeholder="Search alumni, company, role..." value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
          <Select value={verification} onChange={(event) => setVerification(event.target.value)}>
            <option value="all">All verification</option>
            <option value="true">Verified</option>
            <option value="false">Unverified</option>
          </Select>
          <Select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
            <option value="name">Sort by name</option>
            <option value="company">Sort by company</option>
            <option value="graduation_year">Sort by graduation</option>
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="max-h-[70vh] overflow-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="sticky top-0 z-10 bg-zinc-950/95 backdrop-blur">
              <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-zinc-500">
                <th className="px-5 py-4">Alumni</th>
                <th className="px-5 py-4">Company</th>
                <th className="px-5 py-4">Role</th>
                <th className="px-5 py-4"><span className="inline-flex items-center gap-1"><ArrowDownUp size={13} />Graduation</span></th>
                <th className="px-5 py-4">Domains</th>
                <th className="px-5 py-4">Verified</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filtered.map((person) => (
                <tr key={person.alumni_id} className="transition hover:bg-white/[0.03]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 place-items-center rounded-xl bg-zinc-800 text-xs font-bold text-white">{initials(person.name)}</div>
                      <div>
                        <p className="font-medium text-white">{person.name}</p>
                        <p className="text-xs text-zinc-500">{person.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-zinc-300">{person.company}</td>
                  <td className="px-5 py-4 text-zinc-400">{person.role}</td>
                  <td className="px-5 py-4 text-zinc-400">{person.graduation_year}</td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">{person.domains?.map((domain) => <Badge key={domain}>{domain}</Badge>)}</div>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      onClick={() => onToggle(person.alumni_id)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition ${person.is_verified ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-200' : 'border-zinc-700 bg-zinc-900 text-zinc-400'}`}
                    >
                      <BadgeCheck size={14} />
                      {person.is_verified ? 'Verified' : 'Pending'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
