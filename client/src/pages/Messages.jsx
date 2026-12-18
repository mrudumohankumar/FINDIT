import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../hooks/useApi';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { Mail, User, ChevronRight, Send } from 'lucide-react';

export default function Messages() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const res = await api.get('/messages/conversations');
      setConversations(res.data.conversations || []);
    } catch (err) {
      console.error('Conversations error', err);
    } finally {
      setLoading(false);
    }
  };

  const selectConv = (conv) => {
    setActiveConv(conv);
    loadMessages(conv._id);
  };

  const loadMessages = async (id) => {
    try {
      const res = await api.get(`/messages/${id}`);
      setMessages(res.data.messages || []);
    } catch (err) {
      console.error('Messages error', err);
    }
  };

  const send = async (e) => {
    e.preventDefault();
    if (!input.trim() || !activeConv) return;
    setSending(true);
    try {
      await api.post('/messages', { conversationId: activeConv._id, content: input });
      setInput('');
      loadMessages(activeConv._id);
    } catch (err) {
      console.error('Send error', err);
    } finally {
      setSending(false);
    }
  };

  if (loading) return <Loader size="lg" className="mx-auto" />;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 h-screen flex flex-col overflow-hidden">
        <h1 className="text-3xl font-display font-bold text-navy mb-8">Messages</h1>

        <div className="flex-1 flex overflow-hidden">
          <div className="w-full lg:w-1/3 border-r border-slate-100 bg-white rounded-3xl shadow-soft flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-50">
              <h2 className="text-sm font-semibold text-navy">Conversations</h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              {conversations.length === 0 ? (
                <div className="p-8 text-center">
                  <User className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-muted text-sm">No conversations yet.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {conversations.map((c) => {
                    const other = c.participants.find(p => String(p._id) !== String(user._id));
                    const unread = c.unreadCounts?.[String(user._id)] || 0;
                    return (
                      <button
                        key={c._id}
                        onClick={() => selectConv(c)}
                        className={`w-full px-4 py-4 flex items-center gap-4 transition-colors ${activeConv?._id === c._id ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}
                      >
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                          {other ? other.fullName.charAt(0) : '?'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-navy truncate">{other ? other.fullName : 'Unknown'}</p>
                          <p className="text-xs text-muted truncate">{c.lastMessage || 'No messages yet'}</p>
                        </div>
                        {unread > 0 && (
                          <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center">{unread}</span>
                        )}
                        <ChevronRight className="w-4 h-4 text-slate-300" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 flex flex-col bg-white">
            {!activeConv ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center">
                <Mail className="w-16 h-16 text-slate-200 mb-4" />
                <h2 className="text-lg font-semibold text-navy mb-2">Select a conversation</h2>
                <p className="text-muted text-sm">Start messaging from your matches or dashboard.</p>
              </div>
            ) : (
              <div className="flex flex-col h-full">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-sm font-bold">
                      {activeConv.participants.find(p => String(p._id) !== String(user._id))?.fullName.charAt(0) || '?'}
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold text-navy">
                        {activeConv.participants.find(p => String(p._id) !== String(user._id))?.fullName || 'Conversation'}
                      </h2>
                      <p className="text-xs text-muted">Secure messaging</p>
                    </div>
                  </div>
                  <Link to="/dashboard" className="text-xs text-indigo-600 hover:text-indigo-700">Back to dashboard</Link>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.length === 0 ? (
                    <div className="text-center text-muted text-sm">
                      No messages yet. Start the conversation!
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg._id}
                        className={`flex ${msg.sender._id === user._id ? 'justify-end' : 'justify-start'} `}
                      >
                        <div className={`max-w-[80%] p-3 rounded-2xl ${msg.sender._id === user._id ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-100 text-text rounded-tl-none'}`}>
                          <p className="text-sm">{msg.content}</p>
                          <p className="text-[10px] mt-1 opacity-60">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-4 border-t border-slate-100 bg-slate-50">
                  <form onSubmit={send} className="flex items-center gap-3">
                    <input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Type a message..."
                      className="input flex-1"
                      disabled={!activeConv}
                    />
                    <button
                      type="submit"
                      disabled={!input.trim() || sending}
                      className="btn indigo px-4"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
