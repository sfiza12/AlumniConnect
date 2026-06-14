import React from 'react';
import { motion } from 'framer-motion';
import { CalendarClock, ExternalLink, MessageCircle, MessageSquareText, Star, Video } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../lib/api';
import { formatDateTime } from '../lib/utils';
import { SectionHeader } from '../components/SectionHeader';
import { EmptyState } from '../components/EmptyState';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge, StatusBadge } from '../components/ui/badge';
import { Field, Select, Textarea } from '../components/ui/form';
import { Modal } from '../components/ui/modal';

const modeIcons = {
  'Google Meet': '🟢',
  'Zoom': '🔵',
  'Microsoft Teams': '🟣',
  'In-person': '📍',
  'Other': '🔗'
};

export function MySessions({ requests, onRefresh, onNavigate }) {
  const [tab, setTab] = React.useState('upcoming');
  const [selectedSession, setSelectedSession] = React.useState(null);
  const [rating, setRating] = React.useState(5);
  const [comments, setComments] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  const now = new Date();
  const visible = requests.filter((request) => {
    const completed = request.session_id && request.scheduled_at && new Date(request.scheduled_at.replace(' ', 'T')) < now;
    return tab === 'completed' ? completed : !completed;
  });

  async function submitFeedback(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await api('/api/feedback', {
        method: 'POST',
        body: JSON.stringify({ session_id: selectedSession.session_id, rating, comments, given_by: 'student' })
      });
      toast.success('Feedback submitted');
      setSelectedSession(null);
      setComments('');
      setRating(5);
      await onRefresh();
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
        title="My Sessions"
        description="Track requests, confirmed mentorship calls, scheduled meetings, and feedback."
      />
      <div className="mb-5 inline-flex rounded-2xl border border-white/10 bg-white/[0.04] p-1">
        {['upcoming', 'completed'].map((item) => (
          <button
            key={item}
            onClick={() => setTab(item)}
            className={`rounded-xl px-4 py-2 text-sm font-medium capitalize transition ${tab === item ? 'bg-indigo-500 text-white' : 'text-zinc-500 hover:text-white'}`}
          >
            {item}
          </button>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="divide-y divide-white/10">
          {visible.map((request, index) => {
            const completed = request.session_id && request.scheduled_at && new Date(request.scheduled_at.replace(' ', 'T')) < now;
            const displayMode = request.meeting_mode || request.mode || request.preferred_mode || 'Google Meet';
            return (
              <motion.article
                key={request.request_id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04 }}
                className="grid gap-4 p-5 md:grid-cols-[170px_1fr_auto]"
              >
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <CalendarClock size={18} className="text-indigo-300" />
                  <p className="mt-3 text-sm font-semibold text-white">{formatDateTime(request.scheduled_at || request.preferred_time)}</p>
                  <div className="mt-1.5 flex items-center gap-1.5 text-xs text-zinc-500">
                    <span>{modeIcons[displayMode] || '🔗'}</span>
                    <span>{displayMode}</span>
                  </div>
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-white">{request.alumni_name}</h3>
                    <StatusBadge status={request.status} />
                    <Badge tone="indigo">{request.session_type || 'Career Guidance'}</Badge>
                    {request.meeting_mode && <Badge>{request.meeting_mode}</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-zinc-500">{request.role}, {request.company}</p>
                  <p className="mt-3 max-w-3xl text-sm leading-6 text-zinc-300">{request.goal}</p>
                  {request.mentor_notes && (
                    <div className="mt-3 rounded-xl bg-white/[0.04] p-3">
                      <p className="text-xs font-medium uppercase text-zinc-600">Mentor note</p>
                      <p className="mt-1 text-sm text-zinc-400">{request.mentor_notes}</p>
                    </div>
                  )}
                  {request.outcome_notes && !request.mentor_notes && (
                    <p className="mt-3 rounded-xl bg-white/[0.04] p-3 text-sm text-zinc-400">{request.outcome_notes}</p>
                  )}
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  {/* Join Session — prominent CTA */}
                  {request.status === 'confirmed' && request.meeting_link && (
                    <Button
                      size="sm"
                      onClick={() => window.open(request.meeting_link, '_blank', 'noopener,noreferrer')}
                    >
                      <Video size={15} />
                      Join Session
                      <ExternalLink size={12} />
                    </Button>
                  )}
                  {/* Message Mentor */}
                  {request.status === 'confirmed' && onNavigate && (
                    <Button variant="secondary" size="sm" onClick={() => onNavigate('messages')}>
                      <MessageCircle size={15} />
                      Message
                    </Button>
                  )}
                  {/* Feedback */}
                  {completed && (
                    <Button variant="secondary" size="sm" onClick={() => setSelectedSession(request)}>
                      <Star size={15} />
                      Feedback
                    </Button>
                  )}
                </div>
              </motion.article>
            );
          })}
          {!visible.length && <div className="p-5"><EmptyState title="Nothing here yet" message="Session activity will appear in this timeline." /></div>}
        </div>
      </Card>

      {selectedSession && (
        <Modal title={`Feedback for ${selectedSession.alumni_name}`} onClose={() => setSelectedSession(null)}>
          <form onSubmit={submitFeedback} className="space-y-4">
            <Field label="Rating">
              <Select value={rating} onChange={(event) => setRating(event.target.value)}>
                {[5, 4, 3, 2, 1].map((item) => <option key={item} value={item}>{item}</option>)}
              </Select>
            </Field>
            <Field label="Comments">
              <Textarea className="min-h-28" value={comments} onChange={(event) => setComments(event.target.value)} />
            </Field>
            <Button className="w-full" disabled={saving}>{saving ? 'Saving...' : 'Submit feedback'}</Button>
          </form>
        </Modal>
      )}
    </>
  );
}
