import React from 'react';
import { motion } from 'framer-motion';
import { CalendarClock, CheckCircle2, Clock3, Link2, X } from 'lucide-react';
import { formatDateTime, initials } from '../lib/utils';
import { meetingModes } from '../data/constants';
import { SectionHeader } from '../components/SectionHeader';
import { EmptyState } from '../components/EmptyState';
import { Button } from '../components/ui/button';
import { Badge, StatusBadge } from '../components/ui/badge';
import { Card } from '../components/ui/card';
import { Modal } from '../components/ui/modal';
import { Field, Input, Select, Textarea } from '../components/ui/form';

export function AlumniRequests({ requests, onDecision }) {
  const [acceptTarget, setAcceptTarget] = React.useState(null);
  const [scheduledAt, setScheduledAt] = React.useState('');
  const [meetingMode, setMeetingMode] = React.useState('Google Meet');
  const [meetingLink, setMeetingLink] = React.useState('');
  const [mentorNotes, setMentorNotes] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);

  const counts = {
    pending: requests.filter((item) => item.status === 'pending').length,
    confirmed: requests.filter((item) => item.status === 'confirmed').length,
    declined: requests.filter((item) => item.status === 'declined').length
  };

  function openAcceptModal(request) {
    setAcceptTarget(request);
    setScheduledAt(request.preferred_time ? request.preferred_time.replace(' ', 'T').slice(0, 16) : '');
    setMeetingMode(request.preferred_mode || 'Google Meet');
    setMeetingLink('');
    setMentorNotes('');
  }

  function closeModal() {
    setAcceptTarget(null);
  }

  async function handleAccept(e) {
    e.preventDefault();
    if (!scheduledAt) return;
    setSubmitting(true);
    await onDecision(acceptTarget, 'confirmed', {
      scheduled_at: scheduledAt.replace('T', ' '),
      meeting_mode: meetingMode,
      meeting_link: meetingLink.trim() || null,
      mentor_notes: mentorNotes.trim() || null
    });
    setSubmitting(false);
    closeModal();
  }

  return (
    <>
      <SectionHeader eyebrow="alumni workspace" title="Session Requests" description="Review student requests, accept sessions, or decline when it is not a fit." />
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <MiniStat label="Pending" value={counts.pending} icon={Clock3} />
        <MiniStat label="Confirmed" value={counts.confirmed} icon={CheckCircle2} />
        <MiniStat label="Declined" value={counts.declined} icon={X} />
      </div>
      <div className="space-y-4">
        {requests.map((request, index) => (
          <motion.article
            key={request.request_id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.035 }}
          >
            <Card className="p-5">
              <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 place-items-center rounded-2xl bg-zinc-800 text-sm font-bold text-white">{initials(request.student_name)}</div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-white">{request.student_name}</h3>
                        <StatusBadge status={request.status} />
                        <Badge tone="indigo">{request.session_type || 'Career Guidance'}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-zinc-500">{request.department}, batch {request.batch_year}</p>
                    </div>
                  </div>
                  <p className="mt-4 max-w-4xl text-sm leading-6 text-zinc-300">{request.goal}</p>
                  <div className="mt-4 grid gap-3 md:grid-cols-3">
                    <Info label="Preferred time" value={formatDateTime(request.preferred_time)} />
                    <Info label="Mode" value={request.preferred_mode || 'Google Meet'} />
                    <Info label="Student email" value={request.student_email} />
                  </div>
                  {/* Show session details for confirmed requests */}
                  {request.status === 'confirmed' && request.session_id && (
                    <div className="mt-4 grid gap-3 md:grid-cols-3">
                      <Info label="Scheduled" value={formatDateTime(request.scheduled_at)} />
                      <Info label="Meeting mode" value={request.meeting_mode || request.mode || 'Google Meet'} />
                      <Info label="Meeting link" value={request.meeting_link ? (
                        <a href={request.meeting_link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-indigo-300 hover:text-indigo-200 transition">
                          <Link2 size={12} /> Join
                        </a>
                      ) : 'Not set'} />
                    </div>
                  )}
                </div>
                {request.status === 'pending' && (
                  <div className="flex shrink-0 gap-2">
                    <Button size="sm" onClick={() => openAcceptModal(request)}><CheckCircle2 size={15} />Accept</Button>
                    <Button size="sm" variant="danger" onClick={() => onDecision(request, 'declined')}><X size={15} />Reject</Button>
                  </div>
                )}
              </div>
            </Card>
          </motion.article>
        ))}
        {!requests.length && <EmptyState title="No requests yet" message="When students request mentorship, the queue will appear here." />}
      </div>

      {/* ── Accept Session Modal ───────────────────────────────────── */}
      {acceptTarget && (
        <Modal title="Accept session" onClose={closeModal}>
          <form onSubmit={handleAccept} className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-zinc-800 text-sm font-bold text-white">
                  {initials(acceptTarget.student_name)}
                </div>
                <div>
                  <p className="font-medium text-white">{acceptTarget.student_name}</p>
                  <p className="text-xs text-zinc-500">{acceptTarget.department}, batch {acceptTarget.batch_year}</p>
                </div>
              </div>
              <p className="mt-3 text-sm text-zinc-400">{acceptTarget.goal}</p>
            </div>

            <Field label="Session date & time *">
              <Input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} required />
            </Field>
            <Field label="Meeting mode">
              <Select value={meetingMode} onChange={(e) => setMeetingMode(e.target.value)}>
                {meetingModes.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
              </Select>
            </Field>
            <Field label="Meeting link">
              <Input
                type="url"
                placeholder="https://meet.google.com/abc-defg-hij"
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
              />
            </Field>
            <Field label="Note to student (optional)">
              <Textarea
                placeholder="Any preparation suggestions or topics to cover..."
                value={mentorNotes}
                onChange={(e) => setMentorNotes(e.target.value)}
                className="min-h-20"
              />
            </Field>
            <div className="flex gap-2 pt-2">
              <Button className="flex-1" disabled={!scheduledAt || submitting}>
                <CalendarClock size={15} />
                {submitting ? 'Scheduling...' : 'Confirm & schedule'}
              </Button>
              <Button variant="ghost" type="button" onClick={closeModal}>Cancel</Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

function MiniStat({ label, value, icon: Icon }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500">{label}</p>
        <Icon size={18} className="text-indigo-300" />
      </div>
      <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
    </Card>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
      <p className="text-xs uppercase tracking-wide text-zinc-600">{label}</p>
      <div className="mt-1 break-words text-sm text-zinc-300">{value || 'Not set'}</div>
    </div>
  );
}
