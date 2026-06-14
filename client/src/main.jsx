import React from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster, toast } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';
import { api } from './lib/api';
import { AppShell } from './components/layout/AppShell';
import { PageTransition } from './components/PageTransition';
import { AuthPage } from './pages/AuthPage';
import { FindMentors } from './pages/FindMentors';
import { MySessions } from './pages/MySessions';
import { AlumniRequests } from './pages/AlumniRequests';
import { AlumniDirectory } from './pages/AlumniDirectory';
import { Dashboard } from './pages/Dashboard';
import { Profile } from './pages/Profile';
import { Messages } from './pages/Messages';
import './styles.css';

function App() {
  const [currentUser, setCurrentUser] = React.useState(() => {
    const saved = localStorage.getItem('alumniconnect:user');
    return saved ? JSON.parse(saved) : null;
  });
  const [page, setPage] = React.useState('mentors');
  const [mentors, setMentors] = React.useState([]);
  const [allAlumni, setAllAlumni] = React.useState([]);
  const [domains, setDomains] = React.useState([]);
  const [requests, setRequests] = React.useState([]);
  const [alumniRequests, setAlumniRequests] = React.useState([]);
  const [stats, setStats] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [unreadCount, setUnreadCount] = React.useState(0);

  const loadCore = React.useCallback(async () => {
    const requestPromise = currentUser?.role === 'student'
      ? api(`/api/requests/${currentUser.id}`)
      : Promise.resolve([]);
    const alumniRequestPromise = currentUser?.role === 'alumni'
      ? api(`/api/alumni/${currentUser.id}/requests`).catch(() => [])
      : Promise.resolve([]);

    const [mentorData, directoryData, domainData, requestData, alumniRequestData, statsData] = await Promise.all([
      api('/api/alumni'),
      api('/api/alumni/all'),
      api('/api/domains'),
      requestPromise,
      alumniRequestPromise,
      api('/api/stats')
    ]);

    setMentors(mentorData);
    setAllAlumni(directoryData);
    setDomains(domainData);
    setRequests(requestData);
    setAlumniRequests(alumniRequestData);
    setStats(statsData);
  }, [currentUser]);

  // Fetch unread notification count
  const loadNotifications = React.useCallback(async () => {
    if (!currentUser) return;
    try {
      const data = await api(`/api/notifications?role=${currentUser.role}&user_id=${currentUser.id}`);
      setUnreadCount(data.unreadMessages || 0);
    } catch { /* ignore */ }
  }, [currentUser]);

  React.useEffect(() => {
    let active = true;
    async function loadInitial() {
      setLoading(true);
      try {
        const domainData = await api('/api/domains');
        if (!active) return;
        setDomains(domainData);
        if (currentUser) {
          await loadCore();
          await loadNotifications();
        }
      } catch (error) {
        toast.error(error.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadInitial();
    return () => {
      active = false;
    };
  }, [currentUser, loadCore, loadNotifications]);

  // 30s notification polling
  React.useEffect(() => {
    if (!currentUser) return;
    const timer = setInterval(loadNotifications, 30000);
    return () => clearInterval(timer);
  }, [currentUser, loadNotifications]);

  function handleAuthed(user) {
    localStorage.setItem('alumniconnect:user', JSON.stringify(user));
    setCurrentUser(user);
    setPage(user.role === 'student' ? 'mentors' : 'requests');
  }

  function logout() {
    localStorage.removeItem('alumniconnect:user');
    setCurrentUser(null);
    setRequests([]);
    setAlumniRequests([]);
    setUnreadCount(0);
    setPage('mentors');
  }

  const updateCurrentUser = React.useCallback((user) => {
    localStorage.setItem('alumniconnect:user', JSON.stringify(user));
    setCurrentUser(user);
  }, []);

  async function refreshSessions() {
    if (currentUser?.role !== 'student') return;
    const requestData = await api(`/api/requests/${currentUser.id}`);
    setRequests(requestData);
    setStats(await api('/api/stats'));
  }

  async function toggleVerification(id) {
    try {
      await api(`/api/alumni/${id}/verify`, { method: 'PATCH' });
      toast.success('Verification updated');
      await loadCore();
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function handleAlumniDecision(request, status, sessionData) {
    try {
      await api(`/api/requests/${request.request_id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          scheduled_at: sessionData?.scheduled_at || request.preferred_time,
          mode: sessionData?.meeting_mode || request.preferred_mode,
          meeting_link: sessionData?.meeting_link || null,
          meeting_mode: sessionData?.meeting_mode || request.preferred_mode || 'Google Meet',
          mentor_notes: sessionData?.mentor_notes || null
        })
      });
      toast.success(status === 'confirmed' ? 'Session accepted & conversation created' : 'Request rejected');
      await loadCore();
      await loadNotifications();
    } catch (error) {
      toast.error(error.message);
    }
  }

  const pages = {
    mentors: <FindMentors mentors={mentors} domains={domains} currentUser={currentUser} loading={loading} onRefreshSessions={refreshSessions} />,
    messages: <Messages currentUser={currentUser} />,
    sessions: <MySessions requests={requests} onRefresh={loadCore} onNavigate={setPage} />,
    requests: <AlumniRequests requests={alumniRequests} onDecision={handleAlumniDecision} />,
    directory: <AlumniDirectory alumni={allAlumni} onToggle={toggleVerification} />,
    dashboard: <Dashboard stats={stats} />,
    profile: <Profile currentUser={currentUser} domains={domains} onUpdateUser={updateCurrentUser} onLogout={logout} />
  };

  if (!currentUser) {
    return (
      <>
        <Toaster position="top-right" toastOptions={{ className: 'dark-toast' }} />
        <AuthPage domains={domains} onAuthed={handleAuthed} />
      </>
    );
  }

  return (
    <AppShell currentUser={currentUser} page={page} onPageChange={setPage} onLogout={logout} unreadCount={unreadCount}>
      <Toaster position="top-right" toastOptions={{ className: 'dark-toast' }} />
      <AnimatePresence mode="wait">
        <PageTransition key={page}>{pages[page]}</PageTransition>
      </AnimatePresence>
    </AppShell>
  );
}

createRoot(document.getElementById('root')).render(<App />);
