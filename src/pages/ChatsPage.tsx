import React, { useState, useRef, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  MessagesSquare,
  Send,
  ExternalLink,
  X,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';

interface ChatMessage {
  id: string;
  sender: 'client' | 'admin';
  senderName: string;
  text: string;
  timestamp: string;
}

interface ChatConversation {
  id: string;
  clientName: string;
  clientAvatar: string;
  packageName: string;
  quotationNumber: string;
  quotationVersion: string;
  timestamp: string;
  lastMessage: string;
  lastSender: 'You' | 'Client';
  messages: ChatMessage[];
}

const STORAGE_KEY_CHATS = 'travelcrm_chats_b2b_v2';

export const ChatsPage: React.FC = () => {
  const navigate = useNavigate();
  const { authUser } = useQuotation();

  // Role Gate: Agency Admin Only
  const isAdmin = authUser?.role === 'Agency Admin' || authUser?.role === 'Company Admin' || (authUser?.role as any) === 'admin';
  if (!isAdmin) {
    return <Navigate to="/leads" replace />;
  }

  // Persistent conversations state
  const [conversations, setConversations] = useState<ChatConversation[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_CHATS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Failed to load chats from localStorage:', e);
    }
    return [];
  });

  // Selected conversation state: null by default as per specification
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CHATS, JSON.stringify(conversations));
    } catch (e) {
      console.error('Failed to save chats to localStorage:', e);
    }
  }, [conversations]);

  const activeConversation = conversations.find((c) => c.id === selectedConversationId) || null;

  // Auto-scroll to bottom of messages when new message is added or conversation selected
  useEffect(() => {
    if (selectedConversationId && activeConversation) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [selectedConversationId, activeConversation?.messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeConversation) return;

    const trimmed = replyText.trim();
    const now = new Date();
    const formattedTimestamp = now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }) + ', ' + now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).toLowerCase();

    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'admin',
      senderName: authUser?.username || 'Harish',
      text: trimmed,
      timestamp: formattedTimestamp,
    };

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== activeConversation.id) return c;
        return {
          ...c,
          timestamp: formattedTimestamp,
          lastMessage: trimmed,
          lastSender: 'You',
          messages: [...c.messages, newMessage],
        };
      })
    );

    setReplyText('');
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6 space-y-5 transition-colors">
      {/* 1. Page Header */}
      <div>
        <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white tracking-tight">
          Chats
        </h1>
        <p className="text-[13px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
          Messages from clients viewing their quotation weblinks.
        </p>
      </div>

      {/* 2. 2-Column Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column — Conversations List */}
        <div className="lg:col-span-4 xl:col-span-3 bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] overflow-hidden shadow-2xs">
          {/* Indigo-to-Cyan Gradient Header */}
          <div className="bg-gradient-to-r from-[#5B46F6] via-[#4F6EF7] to-[#0EA5E9] px-4 py-3 flex items-center justify-between text-white font-semibold text-[14px]">
            <div className="flex items-center gap-2">
              <MessagesSquare className="w-4 h-4 shrink-0" />
              <span>Conversations</span>
            </div>
            <span className="bg-white/20 text-white text-[11px] px-2 py-0.5 rounded-full font-bold">
              {conversations.length}
            </span>
          </div>

          {/* Conversations Items List */}
          <div className="divide-y divide-[#F1F5F9] dark:divide-[#232C47]">
            {conversations.length === 0 ? (
              <div className="p-8 text-center text-[13px] text-[#64748B] dark:text-[#8E98B8]">
                No conversations yet
              </div>
            ) : (
            conversations.map((conv) => {
              const isSelected = selectedConversationId === conv.id;

              return (
                <div
                  key={conv.id}
                  onClick={() => setSelectedConversationId(conv.id)}
                  className={`p-3.5 flex items-start gap-3 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#EEF2FF] dark:bg-[#1E2548] border-l-[3.5px] border-l-[#5B46F6]'
                      : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                  }`}
                >
                  {/* Circular soft sky-blue avatar displaying "B" */}
                  <div className="w-10 h-10 rounded-full bg-[#E0F2FE] dark:bg-[#172554] text-[#0284C7] dark:text-[#38BDF8] font-bold text-[14px] flex items-center justify-center shrink-0 shadow-2xs">
                    {conv.clientAvatar}
                  </div>

                  {/* Text stack */}
                  <div className="min-w-0 flex-1">
                    {/* Top row: Client name + Timestamp */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-bold text-[#0F172A] dark:text-white truncate">
                        {conv.clientName}
                      </span>
                      <span className="text-[11px] text-[#94A3B8] dark:text-[#64748B] shrink-0 font-medium">
                        {conv.timestamp}
                      </span>
                    </div>

                    {/* Package line */}
                    <p className="text-[12px] text-[#475569] dark:text-[#94A3B8] truncate mt-0.5">
                      {conv.packageName}
                    </p>

                    {/* Last message preview */}
                    <p className="text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1] truncate mt-0.5">
                      {conv.lastSender}: {conv.lastMessage}
                    </p>
                  </div>
                </div>
              );
            }))}
          </div>
        </div>

        {/* Right Column — Empty State & Active Chat Thread */}
        <div className="lg:col-span-8 xl:col-span-9 bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] min-h-[480px] flex flex-col shadow-2xs overflow-hidden">
          {selectedConversationId === null || !activeConversation ? (
            /* Default Unselected State */
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 min-h-[480px]">
              <MessagesSquare className="w-8 h-8 text-[#64748B] dark:text-[#8E98B8] mb-2.5 stroke-[1.75]" />
              <span className="text-[14px] font-medium text-[#64748B] dark:text-[#8E98B8]">
                Choose a conversation
              </span>
            </div>
          ) : (
            /* Selected Conversation State (when "B2B" is clicked) */
            <div className="flex-1 flex flex-col h-full min-h-[480px]">
              {/* Chat Header */}
              <div className="px-5 py-3.5 border-b border-[#F1F5F9] dark:border-[#232C47] flex items-center justify-between flex-wrap gap-2 bg-slate-50/50 dark:bg-[#111629]/50">
                <div className="flex items-center gap-2">
                  <h3 className="text-[15px] font-bold text-[#0F172A] dark:text-white">
                    {activeConversation.clientName}
                  </h3>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                  {/* Singapore Package for B2B · Quotation #986 (Version 2) pill */}
                  <span className="bg-[#EEF2FF] dark:bg-[#1E2548] text-[#4F46E5] dark:text-[#A5B4FC] border border-indigo-100 dark:border-indigo-900/50 px-3 py-1 rounded-full text-[11.5px] font-semibold flex items-center gap-1.5 shadow-2xs">
                    <span>
                      {activeConversation.packageName} · Quotation #{activeConversation.quotationNumber} ({activeConversation.quotationVersion})
                    </span>
                  </span>

                  {/* View Quotation Button */}
                  <button
                    type="button"
                    onClick={() => navigate('/quotations')}
                    className="bg-white dark:bg-[#151B2E] border border-[#E2E8F0] dark:border-[#26304D] hover:bg-slate-50 dark:hover:bg-[#1E2640] text-[#334155] dark:text-[#CBD5E1] rounded-xl px-3 py-1 text-[11.5px] font-semibold flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
                    title="View Quotation Details"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#5B46F6]" />
                    <span>Quotation</span>
                  </button>

                  {/* Close conversation button */}
                  <button
                    type="button"
                    onClick={() => setSelectedConversationId(null)}
                    className="text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Close conversation view"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Message History */}
              <div className="flex-1 p-5 space-y-3.5 overflow-y-auto max-h-[460px] min-h-[320px] bg-[#FAFBFD] dark:bg-[#0D1222]/50">
                {activeConversation.messages.map((m) => {
                  const isAgent = m.sender === 'admin';

                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isAgent ? 'items-end' : 'items-start'}`}
                    >
                      {/* Sender label */}
                      <span
                        className={`text-[11px] font-semibold mb-1 px-1 ${
                          isAgent
                            ? 'text-[#5B46F6] dark:text-[#818CF8]'
                            : 'text-[#0284C7] dark:text-[#38BDF8]'
                        }`}
                      >
                        {m.senderName}
                      </span>

                      {/* Bubble */}
                      <div
                        className={`max-w-[85%] sm:max-w-[75%] px-4 py-2.5 text-[13px] leading-relaxed shadow-2xs ${
                          isAgent
                            ? 'bg-[#5B46F6] text-white rounded-2xl rounded-tr-xs shadow-xs'
                            : 'bg-white dark:bg-[#1E2538] text-[#0F172A] dark:text-white border border-[#E2E8F0] dark:border-[#28324C] rounded-2xl rounded-tl-xs'
                        }`}
                      >
                        {m.text}
                      </div>

                      {/* Timestamp */}
                      <span className="text-[10.5px] text-[#94A3B8] dark:text-[#64748B] mt-1 px-1 font-medium">
                        {m.timestamp}
                      </span>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Bottom Message Composer */}
              <form
                onSubmit={handleSendMessage}
                className="p-3.5 border-t border-[#F1F5F9] dark:border-[#232C47] flex items-center gap-2.5 bg-white dark:bg-[#151B2E]"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Type a reply to ${activeConversation.clientName}...`}
                  className="flex-1 h-10 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-[#F8FAFC] dark:bg-[#111629] px-3.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] outline-none focus:border-[#5B46F6] transition-colors"
                />
                <button
                  type="submit"
                  disabled={!replyText.trim()}
                  className="bg-[#5B46F6] hover:bg-[#4F46E5] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl px-4 h-10 text-[13px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatsPage;