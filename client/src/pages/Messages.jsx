import React from 'react';
import { motion } from 'framer-motion';
import { Check, CheckCheck, MessageCircle, Send } from 'lucide-react';
import { api } from '../lib/api';
import { cn, initials } from '../lib/utils';
import { SectionHeader } from '../components/SectionHeader';
import { Button } from '../components/ui/button';

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr.replace(' ', 'T')).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr.replace(' ', 'T')).toLocaleDateString('en', { month: 'short', day: 'numeric' });
}

function formatMsgTime(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr.replace(' ', 'T')).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' });
}

export function Messages({ currentUser }) {
  const [conversations, setConversations] = React.useState([]);
  const [activeId, setActiveId] = React.useState(null);
  const [messages, setMessages] = React.useState([]);
  const [convMeta, setConvMeta] = React.useState(null);
  const [draft, setDraft] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [sending, setSending] = React.useState(false);
  const messagesEndRef = React.useRef(null);
  const inputRef = React.useRef(null);

  // Load conversations
  const loadConversations = React.useCallback(async () => {
    try {
      const data = await api(`/api/conversations?role=${currentUser.role}&user_id=${currentUser.id}`);
      setConversations(data);
    } catch { /* ignore */ }
  }, [currentUser]);

  // Load messages for active conversation
  const loadMessages = React.useCallback(async (convId) => {
    if (!convId) return;
    try {
      const data = await api(`/api/conversations/${convId}/messages?role=${currentUser.role}&user_id=${currentUser.id}`);
      setMessages(data.messages);
      setConvMeta(data.conversation);
      // Mark messages as seen
      await api('/api/messages/seen', {
        method: 'PATCH',
        body: JSON.stringify({ conversation_id: convId, reader_role: currentUser.role })
      });
    } catch { /* ignore */ }
  }, [currentUser]);

  // Initial load
  React.useEffect(() => {
    setLoading(true);
    loadConversations().finally(() => setLoading(false));
  }, [loadConversations]);

  // 30s polling for conversation list
  React.useEffect(() => {
    const timer = setInterval(loadConversations, 30000);
    return () => clearInterval(timer);
  }, [loadConversations]);

  // 10s polling for active conversation messages
  React.useEffect(() => {
    if (!activeId) return;
    const timer = setInterval(() => loadMessages(activeId), 10000);
    return () => clearInterval(timer);
  }, [activeId, loadMessages]);

  // Scroll to bottom on new messages
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function selectConversation(id) {
    setActiveId(id);
    setDraft('');
    loadMessages(id);
    // Update local unread count immediately
    setConversations((prev) => prev.map((c) => c.conversation_id === id ? { ...c, unread_count: 0 } : c));
  }

  async function sendMessage(e) {
    e.preventDefault();
    if (!draft.trim() || !activeId || sending) return;
    setSending(true);

    // Optimistic update
    const optimistic = {
      message_id: Date.now(),
      conversation_id: activeId,
      sender_role: currentUser.role,
      sender_id: currentUser.id,
      content: draft.trim(),
      is_seen: 0,
      created_at: new Date().toISOString()
    };
    setMessages((prev) => [...prev, optimistic]);
    setDraft('');

    try {
      await api('/api/messages', {
        method: 'POST',
        body: JSON.stringify({
          conversation_id: activeId,
          sender_role: currentUser.role,
          sender_id: currentUser.id,
          content: optimistic.content
        })
      });
      await loadMessages(activeId);
      loadConversations();
    } catch { /* ignore */ }
    setSending(false);
    inputRef.current?.focus();
  }

  const activeConv = conversations.find((c) => c.conversation_id === activeId);

  function participantName(conv) {
    return currentUser.role === 'student' ? conv.alumni_name : conv.student_name;
  }
  function participantSubtitle(conv) {
    return currentUser.role === 'student'
      ? `${conv.alumni_role} at ${conv.company}`
      : `${conv.department}, batch ${conv.batch_year}`;
  }

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <SectionHeader
        eyebrow="communication"
        title="Messages"
        description="Direct conversations with your mentorship connections."
      />

      <div className="grid h-[calc(100vh-220px)] min-h-[500px] gap-0 overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 xl:grid-cols-[360px_1fr]">
        {/* ── Conversation sidebar ──────────────────────────────────── */}
        <div className="flex flex-col border-r border-white/10">
          <div className="border-b border-white/10 px-4 py-3">
            <h3 className="text-sm font-semibold text-white">Conversations</h3>
          </div>
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/[0.06]">
                  <MessageCircle size={22} className="text-zinc-600" />
                </div>
                <p className="text-sm font-medium text-zinc-400">No conversations yet</p>
                <p className="text-xs text-zinc-600">Conversations are created when a mentorship request is accepted.</p>
              </div>
            ) : (
              conversations.map((conv) => {
                const isActive = conv.conversation_id === activeId;
                return (
                  <button
                    key={conv.conversation_id}
                    onClick={() => selectConversation(conv.conversation_id)}
                    className={cn(
                      'flex w-full items-start gap-3 border-b border-white/[0.05] px-4 py-3.5 text-left transition hover:bg-white/[0.04]',
                      isActive && 'bg-indigo-500/10 hover:bg-indigo-500/10'
                    )}
                  >
                    <div className={cn(
                      'grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-bold text-white',
                      isActive ? 'bg-indigo-500' : 'bg-gradient-to-br from-zinc-700 to-zinc-800'
                    )}>
                      {initials(participantName(conv))}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className={cn('truncate text-sm font-medium', isActive ? 'text-white' : 'text-zinc-200')}>
                          {participantName(conv)}
                        </p>
                        <span className="shrink-0 text-[10px] text-zinc-600">{timeAgo(conv.last_message_at)}</span>
                      </div>
                      <p className="truncate text-xs text-zinc-500">{participantSubtitle(conv)}</p>
                      <p className="mt-1 truncate text-xs text-zinc-500">{conv.last_message || 'No messages yet'}</p>
                    </div>
                    {conv.unread_count > 0 && (
                      <span className="mt-1 grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-indigo-500 px-1 text-[10px] font-bold text-white">
                        {conv.unread_count}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* ── Chat window ──────────────────────────────────────────── */}
        <div className="flex flex-col">
          {activeConv ? (
            <>
              {/* Chat header */}
              <div className="flex items-center gap-3 border-b border-white/10 px-5 py-3">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 text-sm font-bold text-white">
                  {initials(participantName(activeConv))}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{participantName(activeConv)}</p>
                  <p className="truncate text-xs text-zinc-500">{participantSubtitle(activeConv)}</p>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-5 py-4">
                <div className="mx-auto max-w-3xl space-y-3">
                  {messages.length === 0 && (
                    <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-2 text-center">
                      <MessageCircle size={28} className="text-zinc-700" />
                      <p className="text-sm text-zinc-500">Start the conversation</p>
                    </div>
                  )}
                  {messages.map((msg) => {
                    const isMe = msg.sender_role === currentUser.role && msg.sender_id === currentUser.id;
                    return (
                      <motion.div
                        key={msg.message_id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={cn('flex', isMe ? 'justify-end' : 'justify-start')}
                      >
                        <div className={cn(
                          'max-w-[75%] rounded-2xl px-4 py-2.5',
                          isMe
                            ? 'rounded-br-md bg-indigo-500 text-white'
                            : 'rounded-bl-md border border-white/10 bg-white/[0.04] text-zinc-200'
                        )}>
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                          <div className={cn('mt-1 flex items-center gap-1 text-[10px]', isMe ? 'justify-end text-indigo-200' : 'text-zinc-600')}>
                            <span>{formatMsgTime(msg.created_at)}</span>
                            {isMe && (msg.is_seen ? <CheckCheck size={12} /> : <Check size={12} />)}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* Composer */}
              <form onSubmit={sendMessage} className="border-t border-white/10 px-4 py-3">
                <div className="mx-auto flex max-w-3xl items-center gap-2">
                  <input
                    ref={inputRef}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Type a message..."
                    className="h-10 flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-indigo-400/40"
                  />
                  <Button type="submit" size="sm" disabled={!draft.trim() || sending} className="shrink-0">
                    <Send size={15} />
                  </Button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-10 text-center">
              <div className="grid h-16 w-16 place-items-center rounded-3xl bg-white/[0.04]">
                <MessageCircle size={28} className="text-zinc-600" />
              </div>
              <h3 className="text-lg font-semibold text-zinc-300">Select a conversation</h3>
              <p className="max-w-xs text-sm text-zinc-600">
                Choose a conversation from the sidebar to start messaging your mentorship connection.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
