import React from 'react';
import { Mail, Save, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { sessionTypes } from '../data/constants';
import { api } from '../lib/api';
import { cn, initials } from '../lib/utils';
import { SectionHeader } from '../components/SectionHeader';
import { AchievementsSection } from '../components/AchievementBadge';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Field, Input } from '../components/ui/form';

export function Profile({ currentUser, domains, onUpdateUser, onLogout }) {
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState({
    name: currentUser.name || '',
    email: currentUser.email || '',
    batch_year: currentUser.batch_year || '',
    department: currentUser.department || '',
    graduation_year: currentUser.graduation_year || '',
    company: currentUser.company || '',
    alumni_role: currentUser.alumni_role || '',
    is_accepting_sessions: currentUser.is_accepting_sessions ?? true,
    available_note: currentUser.available_note || '',
    session_types: currentUser.session_types || [],
    password: '',
    domain_ids: []
  });

  React.useEffect(() => {
    let active = true;
    async function loadProfile() {
      setLoading(true);
      try {
        const result = await api(`/api/profile/${currentUser.role}/${currentUser.id}`);
        if (!active) return;
        setForm((current) => ({
          ...current,
          name: result.user.name || '',
          email: result.user.email || '',
          batch_year: result.user.batch_year || '',
          department: result.user.department || '',
          graduation_year: result.user.graduation_year || '',
          company: result.user.company || '',
          alumni_role: result.user.alumni_role || '',
          is_accepting_sessions: result.user.is_accepting_sessions ?? true,
          available_note: result.user.available_note || '',
          session_types: result.user.session_types || [],
          domain_ids: currentUser.role === 'alumni'
            ? domains.filter((domain) => result.user.domains?.includes(domain.domain_name)).map((domain) => domain.domain_id)
            : []
        }));
      } catch (error) {
        toast.error(error.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, [currentUser.id, currentUser.role, domains]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function toggleList(field, value) {
    setForm((current) => ({
      ...current,
      [field]: current[field].includes(value)
        ? current[field].filter((item) => item !== value)
        : [...current[field], value]
    }));
  }

  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = currentUser.role === 'student'
        ? {
            name: form.name,
            email: form.email,
            batch_year: form.batch_year,
            department: form.department,
            password: form.password
          }
        : {
            name: form.name,
            email: form.email,
            graduation_year: form.graduation_year,
            company: form.company,
            role: form.alumni_role,
            domain_ids: form.domain_ids,
            is_accepting_sessions: form.is_accepting_sessions,
            available_note: form.available_note,
            session_types: form.session_types,
            password: form.password
          };
      const result = await api(`/api/profile/${currentUser.role}/${currentUser.id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      });
      setForm((current) => ({ ...current, password: '' }));
      onUpdateUser(result.user);
      toast.success('Profile saved');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <SectionHeader
        eyebrow="account"
        title="Profile"
        description="Manage your saved account information, availability, and session preferences."
        action={<Button variant="secondary" onClick={onLogout}>Logout</Button>}
      />
      <div className="grid gap-5 xl:grid-cols-[340px_1fr]">
        <Card className="p-5">
          <div className="grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-indigo-400 to-violet-500 text-xl font-bold text-white">
            {initials(currentUser.name)}
          </div>
          <h2 className="mt-5 text-xl font-semibold text-white">{currentUser.name}</h2>
          <p className="mt-1 break-words text-sm text-zinc-500">{currentUser.email}</p>
          <div className="mt-5 space-y-3">
            <Info icon={UserRound} label="Account type" value={currentUser.role} />
            <Info icon={Mail} label="Status" value={currentUser.role === 'alumni' ? (form.is_accepting_sessions ? 'Open for sessions' : 'Not accepting') : form.department || 'Student'} />
          </div>
          {currentUser.role === 'alumni' && (
            <div className="mt-5 flex flex-wrap gap-2">
              {form.session_types.map((type) => <Badge key={type} tone="indigo">{type}</Badge>)}
            </div>
          )}
        </Card>

        <Card className="p-5">
          {loading ? (
            <div className="py-16 text-center text-sm text-zinc-500">Loading profile...</div>
          ) : (
            <form onSubmit={saveProfile} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name"><Input value={form.name} onChange={(event) => updateField('name', event.target.value)} required /></Field>
                <Field label="Email"><Input type="email" value={form.email} onChange={(event) => updateField('email', event.target.value)} required /></Field>
              </div>
              {currentUser.role === 'student' ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Batch year"><Input type="number" value={form.batch_year} onChange={(event) => updateField('batch_year', event.target.value)} required /></Field>
                  <Field label="Department"><Input value={form.department} onChange={(event) => updateField('department', event.target.value)} required /></Field>
                </div>
              ) : (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Graduation year"><Input type="number" value={form.graduation_year} onChange={(event) => updateField('graduation_year', event.target.value)} required /></Field>
                    <Field label="Company"><Input value={form.company} onChange={(event) => updateField('company', event.target.value)} required /></Field>
                  </div>
                  <Field label="Role"><Input value={form.alumni_role} onChange={(event) => updateField('alumni_role', event.target.value)} required /></Field>
                  <label className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <input type="checkbox" checked={form.is_accepting_sessions} onChange={(event) => updateField('is_accepting_sessions', event.target.checked)} className="mt-1 h-4 w-4 accent-indigo-500" />
                    <span>
                      <strong className="block text-sm text-white">Accepting session requests</strong>
                      <small className="text-zinc-500">Students can discover you when filtering for open mentors.</small>
                    </span>
                  </label>
                  <Field label="Availability note"><Input value={form.available_note} onChange={(event) => updateField('available_note', event.target.value)} placeholder="Weekday evenings" /></Field>
                  <ChipSelector title="Supported session types" items={sessionTypes.map((type) => ({ id: type, label: type }))} values={form.session_types} onToggle={(type) => toggleList('session_types', type)} />
                  <ChipSelector title="Mentorship domains" items={domains.map((domain) => ({ id: domain.domain_id, label: domain.domain_name }))} values={form.domain_ids} onToggle={(id) => toggleList('domain_ids', id)} />
                </>
              )}
              <Field label="New password"><Input type="password" value={form.password} onChange={(event) => updateField('password', event.target.value)} placeholder="Leave blank to keep current password" /></Field>
              <Button disabled={saving}><Save size={16} />{saving ? 'Saving...' : 'Save profile'}</Button>
            </form>
          )}
        </Card>
      </div>

      <AchievementsSection userRole={currentUser.role} />
    </>
  );
}

function Info({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white/[0.04] p-3">
      <Icon size={17} className="text-indigo-300" />
      <div>
        <p className="text-xs text-zinc-600">{label}</p>
        <p className="text-sm capitalize text-zinc-200">{value}</p>
      </div>
    </div>
  );
}

function ChipSelector({ title, items, values, onToggle }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-zinc-300">{title}</p>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <button
            type="button"
            key={item.id}
            onClick={() => onToggle(item.id)}
            className={cn(
              'rounded-full border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-400 transition hover:border-indigo-400/40 hover:text-white',
              values.includes(item.id) && 'border-indigo-400/40 bg-indigo-500/15 text-indigo-100'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
