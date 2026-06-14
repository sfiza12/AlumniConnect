import React from 'react';
import { motion } from 'framer-motion';
import { BadgeCheck, GraduationCap, ShieldCheck, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { sessionTypes } from '../data/constants';
import { api } from '../lib/api';
import { cn } from '../lib/utils';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Field, Input } from '../components/ui/form';
import { Badge } from '../components/ui/badge';

export function AuthPage({ domains, onAuthed }) {
  const [role, setRole] = React.useState('student');
  const [mode, setMode] = React.useState('login');
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState({
    name: '',
    email: 'aarav.mehta@college.edu',
    password: 'password123',
    batch_year: 2026,
    department: 'Computer Science',
    graduation_year: 2019,
    company: '',
    alumni_role: '',
    domain_ids: [],
    session_types: ['Career Guidance', 'DSA', 'Mock Interview']
  });

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function switchRole(nextRole) {
    setRole(nextRole);
    updateField('email', nextRole === 'student' ? 'aarav.mehta@college.edu' : 'priya.shah@alumni.edu');
  }

  function toggleList(field, value) {
    setForm((current) => ({
      ...current,
      [field]: current[field].includes(value)
        ? current[field].filter((item) => item !== value)
        : [...current[field], value]
    }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = mode === 'login'
        ? { role, email: form.email, password: form.password }
        : role === 'student'
          ? {
              name: form.name,
              email: form.email,
              password: form.password,
              batch_year: form.batch_year,
              department: form.department
            }
          : {
              name: form.name,
              email: form.email,
              password: form.password,
              graduation_year: form.graduation_year,
              company: form.company,
              role: form.alumni_role,
              domain_ids: form.domain_ids,
              session_types: form.session_types
            };
      const result = await api(mode === 'login' ? '/api/auth/login' : `/api/auth/register/${role}`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      toast.success(mode === 'login' ? 'Welcome back' : 'Account created');
      onAuthed(result.user);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[#09090b] px-4 py-8 text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(99,102,241,0.25),transparent_32%),radial-gradient(circle_at_80%_30%,rgba(14,165,233,0.12),transparent_30%)]" />
      <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/80 shadow-2xl shadow-black/40 backdrop-blur-xl lg:grid-cols-[0.9fr_1.1fr]">
        <section className="relative flex flex-col justify-between border-b border-white/10 p-8 lg:border-b-0 lg:border-r">
          <div>
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-indigo-500 shadow-lg shadow-indigo-950/40">
                <GraduationCap size={24} />
              </div>
              <div>
                <h1 className="text-xl font-semibold tracking-tight">AlumniConnect</h1>
                <p className="text-sm text-zinc-500">Premium mentorship workspace</p>
              </div>
            </div>
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="mt-20 max-w-xl">
              <Badge tone="indigo"><Sparkles size={13} /> Mentorship OS</Badge>
              <h2 className="mt-5 text-4xl font-semibold tracking-tight md:text-5xl">Connect students with alumni who are ready to help.</h2>
              <p className="mt-5 text-sm leading-7 text-zinc-400">
                Find open mentors, request focused sessions, confirm and schedule meetings, and grow through structured mentorship in a polished startup-style workspace.
              </p>
            </motion.div>
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {[
              ['Verified', 'alumni network', BadgeCheck],
              ['Live', 'session requests', ShieldCheck],
              ['Smart', 'student filters', Sparkles]
            ].map(([title, text, Icon]) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <Icon size={18} className="text-indigo-300" />
                <p className="mt-3 font-semibold">{title}</p>
                <p className="text-xs text-zinc-500">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid place-items-center p-5 sm:p-8">
          <Card className="w-full max-w-xl p-5">
            <div className="grid grid-cols-2 rounded-2xl bg-white/[0.04] p-1">
              {['student', 'alumni'].map((item) => (
                <button
                  key={item}
                  type="button"
                  className={cn('rounded-xl px-4 py-2 text-sm font-medium capitalize text-zinc-500 transition', role === item && 'bg-indigo-500 text-white shadow-lg shadow-indigo-950/30')}
                  onClick={() => switchRole(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              {['login', 'register'].map((item) => (
                <Button key={item} type="button" variant={mode === item ? 'primary' : 'secondary'} size="sm" onClick={() => setMode(item)}>
                  {item === 'login' ? 'Login' : 'Register'}
                </Button>
              ))}
            </div>

            <form onSubmit={submit} className="mt-6 space-y-4">
              {mode === 'register' && <Field label="Full name"><Input value={form.name} onChange={(event) => updateField('name', event.target.value)} required /></Field>}
              <Field label="Email"><Input type="email" value={form.email} onChange={(event) => updateField('email', event.target.value)} required /></Field>
              <Field label="Password"><Input type="password" value={form.password} onChange={(event) => updateField('password', event.target.value)} required /></Field>

              {mode === 'register' && role === 'student' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Batch year"><Input type="number" value={form.batch_year} onChange={(event) => updateField('batch_year', event.target.value)} required /></Field>
                  <Field label="Department"><Input value={form.department} onChange={(event) => updateField('department', event.target.value)} required /></Field>
                </div>
              )}

              {mode === 'register' && role === 'alumni' && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Graduation year"><Input type="number" value={form.graduation_year} onChange={(event) => updateField('graduation_year', event.target.value)} required /></Field>
                    <Field label="Company"><Input value={form.company} onChange={(event) => updateField('company', event.target.value)} required /></Field>
                  </div>
                  <Field label="Role"><Input value={form.alumni_role} onChange={(event) => updateField('alumni_role', event.target.value)} required /></Field>
                  <ChipSelector title="Mentorship domains" items={domains.map((domain) => ({ id: domain.domain_id, label: domain.domain_name }))} values={form.domain_ids} onToggle={(id) => toggleList('domain_ids', id)} />
                  <ChipSelector title="Session types" items={sessionTypes.map((type) => ({ id: type, label: type }))} values={form.session_types} onToggle={(type) => toggleList('session_types', type)} />
                </>
              )}

              <Button className="w-full" disabled={saving}>{saving ? 'Please wait...' : mode === 'login' ? `Login as ${role}` : `Create ${role} account`}</Button>
            </form>
            {mode === 'login' && <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-3 text-xs text-zinc-500">Demo: {role === 'student' ? 'aarav.mehta@college.edu' : 'priya.shah@alumni.edu'} / password123</p>}
          </Card>
        </section>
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
