import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BadgeCheck, Briefcase, GraduationCap, MessageSquarePlus, Search, Star } from 'lucide-react';
import { useFavorites } from '../hooks/useFavorites';
import toast from 'react-hot-toast';
import { sessionTypes } from '../data/constants';
import { api } from '../lib/api';
import { cn, initials } from '../lib/utils';
import { SectionHeader } from '../components/SectionHeader';
import { Stars } from '../components/Stars';
import { EmptyState } from '../components/EmptyState';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Field, Input, Select, Textarea } from '../components/ui/form';
import { Modal } from '../components/ui/modal';
import { Skeleton } from '../components/ui/skeleton';

export function FindMentors({ mentors, domains, currentUser, loading, onRefreshSessions }) {
  const [query, setQuery] = React.useState('');
  const [sessionType, setSessionType] = React.useState('');
  const [domain, setDomain] = React.useState('');
  const [company, setCompany] = React.useState('');
  const [availability, setAvailability] = React.useState('open');
  const [selected, setSelected] = React.useState(null);
  const [goal, setGoal] = React.useState('');
  const [requestType, setRequestType] = React.useState('Career Guidance');
  const [preferredTime, setPreferredTime] = React.useState('');
  const [preferredMode, setPreferredMode] = React.useState('Google Meet');
  const [saving, setSaving] = React.useState(false);
  const [showFavoritesOnly, setShowFavoritesOnly] = React.useState(false);
  const { isFavorite, toggleFavorite } = useFavorites();

  const companies = [...new Set(mentors.map((mentor) => mentor.company))].sort();
  const filtered = mentors.filter((mentor) => {
    if (showFavoritesOnly && !isFavorite(mentor.alumni_id)) return false;
    const text = `${mentor.name} ${mentor.company} ${mentor.role} ${mentor.domains?.join(' ')}`.toLowerCase();
    return (
      (!query || text.includes(query.toLowerCase())) &&
      (!sessionType || !mentor.session_types?.length || mentor.session_types.includes(sessionType)) &&
      (!domain || mentor.domains?.includes(domain)) &&
      (!company || mentor.company === company) &&
      (availability !== 'open' || mentor.is_accepting_sessions !== false)
    );
  });

  function openRequest(mentor) {
    setSelected(mentor);
    setRequestType(mentor.session_types?.[0] || 'Career Guidance');
  }

  async function submitRequest(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await api('/api/requests', {
        method: 'POST',
        body: JSON.stringify({
          student_id: currentUser.id,
          alumni_id: selected.alumni_id,
          goal,
          session_type: requestType,
          preferred_time: preferredTime,
          preferred_mode: preferredMode
        })
      });
      toast.success('Request sent');
      setSelected(null);
      setGoal('');
      setPreferredTime('');
      await onRefreshSessions();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <SectionHeader
        eyebrow="student workspace"
        title="Find mentors open for sessions"
        description="Search by company, domain, expertise, or session type. Connect with alumni ready to guide you."
      />

      <Card className="mb-6 p-4">
        <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr_0.8fr]">
          <div className="relative">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <Input className="pl-10" placeholder="Search mentors, company, role..." value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
          <Select value={sessionType} onChange={(event) => setSessionType(event.target.value)}>
            <option value="">All session types</option>
            {sessionTypes.map((type) => <option key={type} value={type}>{type}</option>)}
          </Select>
          <Select value={domain} onChange={(event) => setDomain(event.target.value)}>
            <option value="">All domains</option>
            {domains.map((item) => <option key={item.domain_id} value={item.domain_name}>{item.domain_name}</option>)}
          </Select>
          <Select value={company} onChange={(event) => setCompany(event.target.value)}>
            <option value="">All companies</option>
            {companies.map((item) => <option key={item} value={item}>{item}</option>)}
          </Select>
          <Select value={availability} onChange={(event) => setAvailability(event.target.value)}>
            <option value="open">Open only</option>
            <option value="all">All alumni</option>
          </Select>
        </div>
      </Card>

      <div className="mb-4 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setShowFavoritesOnly((v) => !v)}
          className={cn(
            'group/fav inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-all duration-200',
            showFavoritesOnly
              ? 'border-amber-400/40 bg-amber-400/10 text-amber-300 shadow-lg shadow-amber-900/20'
              : 'border-white/10 bg-zinc-900/60 text-zinc-400 hover:border-amber-400/20 hover:text-amber-300'
          )}
        >
          <Star
            size={15}
            className={cn(
              'transition-all duration-200',
              showFavoritesOnly ? 'fill-amber-300 text-amber-300' : 'text-zinc-500 group-hover/fav:text-amber-400'
            )}
          />
          Favorites Only
        </button>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => <Skeleton key={item} className="h-72" />)}
        </div>
      ) : filtered.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((mentor, index) => (
            <MentorCard
              key={mentor.alumni_id}
              mentor={mentor}
              index={index}
              onRequest={openRequest}
              isFavorite={isFavorite(mentor.alumni_id)}
              onToggleFavorite={() => toggleFavorite(mentor.alumni_id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState title="No mentors found" message="Try a broader session type, company, or availability filter." />
      )}

      {selected && (
        <Modal title={`Request ${selected.name}`} onClose={() => setSelected(null)}>
          <form onSubmit={submitRequest} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Session type">
                <Select value={requestType} onChange={(event) => setRequestType(event.target.value)}>
                  {(selected.session_types?.length ? selected.session_types : sessionTypes).map((type) => <option key={type} value={type}>{type}</option>)}
                </Select>
              </Field>
              <Field label="Mode">
                <Select value={preferredMode} onChange={(event) => setPreferredMode(event.target.value)}>
                  <option value="Google Meet">Google Meet</option>
                  <option value="In-person">In-person</option>
                </Select>
              </Field>
            </div>
            <Field label="Preferred time"><Input type="datetime-local" value={preferredTime} onChange={(event) => setPreferredTime(event.target.value)} /></Field>
            <Field label="What do you need help with?"><Textarea className="min-h-28" value={goal} onChange={(event) => setGoal(event.target.value)} required placeholder="Share context, links, or goals for the session." /></Field>
            <Button className="w-full" disabled={saving}>{saving ? 'Sending...' : 'Send request'}</Button>
          </form>
        </Modal>
      )}
    </>
  );
}

function MentorCard({ mentor, index, onRequest, isFavorite, onToggleFavorite }) {
  const open = mentor.is_accepting_sessions !== false;
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.035 }}
      whileHover={{ y: -6 }}
      className="group relative rounded-2xl border border-white/10 bg-zinc-950/70 p-5 shadow-2xl shadow-black/10 transition hover:border-indigo-400/30 hover:bg-zinc-900/70"
    >
      {/* Favorite star button */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onToggleFavorite(); }}
        className="absolute right-3 top-3 z-10 rounded-full p-1.5 transition-all duration-200 hover:bg-white/10"
        aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      >
        <motion.div
          whileTap={{ scale: 0.75 }}
          animate={isFavorite ? { scale: [1, 1.3, 1] } : { scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Star
            size={18}
            className={cn(
              'transition-all duration-200',
              isFavorite
                ? 'fill-amber-300 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.4)]'
                : 'text-zinc-600 hover:text-amber-400'
            )}
          />
        </motion.div>
      </button>

      <div className="flex items-start justify-between gap-4 pr-8">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-indigo-400 to-violet-500 text-sm font-bold text-white shadow-lg shadow-indigo-950/30">{initials(mentor.name)}</div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-white">{mentor.name}</h3>
              {mentor.is_verified && <BadgeCheck size={16} className="text-indigo-300" />}
            </div>
            <p className="mt-1 text-sm text-zinc-500">{mentor.role}</p>
          </div>
        </div>
        <Badge tone={open ? 'emerald' : 'slate'}>{open ? 'Open' : 'Closed'}</Badge>
      </div>

      <div className="mt-5 grid gap-2 text-sm text-zinc-400">
        <div className="flex items-center gap-2"><Briefcase size={16} className="text-zinc-600" />{mentor.company}</div>
        <div className="flex items-center gap-2"><GraduationCap size={16} className="text-zinc-600" />Class of {mentor.graduation_year}</div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {(mentor.session_types || []).slice(0, 3).map((type) => <Badge key={type} tone="indigo">{type}</Badge>)}
        {mentor.domains?.map((item) => <Badge key={item}>{item}</Badge>)}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
        <div>
          <Stars value={mentor.avg_rating} />
          <p className="mt-1 text-xs text-zinc-500">{mentor.session_count} sessions completed</p>
        </div>
        <Button size="sm" disabled={!open} onClick={() => onRequest(mentor)}>
          <MessageSquarePlus size={15} />
          Request
        </Button>
      </div>
    </motion.article>
  );
}
