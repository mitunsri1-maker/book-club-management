import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Calendar,
  MessageSquare,
  BookmarkCheck,
  BarChart3,
  Settings,
  LogOut,
  Search,
  Bell,
  BookMarked,
  Menu,
  X,
} from 'lucide-react';
import { api } from './api/client';
import { LoginScreen } from './components/LoginScreen';
import { DashboardView } from './components/DashboardView';
import { MembersView } from './components/MembersView';
import { BooksView } from './components/BooksView';
import { MeetingsView } from './components/MeetingsView';
import { DiscussionsView } from './components/DiscussionsView';
import { ReadingActivityView } from './components/ReadingActivityView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import type {
  Book,
  DashboardPayload,
  Meeting,
  Member,
  ReadingActivity,
} from './types/bookverse';

type NavTab =
  | 'dashboard'
  | 'members'
  | 'books'
  | 'meetings'
  | 'discussions'
  | 'reading-activity'
  | 'reports'
  | 'settings';

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'books', label: 'Books', icon: BookOpen },
  { id: 'meetings', label: 'Meetings', icon: Calendar },
  { id: 'discussions', label: 'Discussions', icon: MessageSquare },
  { id: 'reading-activity', label: 'Reading Activity', icon: BookmarkCheck },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const SESSION_KEY = 'bookverse_session_member';

export default function App() {
  const [currentMember, setCurrentMember] = useState<Member | null>(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as Member) : null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [activities, setActivities] = useState<ReadingActivity[]>([]);

  const [globalSearch, setGlobalSearch] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; isError: boolean } | null>(null);

  function showToast(msg: string, isError = false) {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3200);
  }

  async function refreshAll() {
    const [dash, mems, bks, mts, acts] = await Promise.all([
      api.getDashboard(),
      api.getMembers(),
      api.getBooks(),
      api.getMeetings(),
      api.getReadingActivity(),
    ]);
    setDashboard(dash);
    setMembers(mems);
    setBooks(bks);
    setMeetings(mts);
    setActivities(acts);
  }

  useEffect(() => {
    if (currentMember) {
      refreshAll().catch((err) => showToast(err.message, true));
    }
  }, [currentMember?.memberId]);

  function handleAuthenticated(member: Member) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(member));
    setCurrentMember(member);
    setActiveTab('dashboard');
  }

  function handleLogout() {
    localStorage.removeItem(SESSION_KEY);
    setCurrentMember(null);
    setNotificationsOpen(false);
  }

  if (!currentMember) {
    return <LoginScreen onAuthenticated={handleAuthenticated} />;
  }

  const currentTabLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Dashboard';

  const trimmedQuery = globalSearch.trim().toLowerCase();
  const searchMatches = trimmedQuery
    ? [
        ...books
          .filter(
            (b) =>
              b.title.toLowerCase().includes(trimmedQuery) ||
              b.author.toLowerCase().includes(trimmedQuery)
          )
          .slice(0, 3)
          .map((b) => ({ label: b.title, sub: `Book · ${b.author}`, tab: 'books' as NavTab })),
        ...members
          .filter((m) => m.fullName.toLowerCase().includes(trimmedQuery))
          .slice(0, 3)
          .map((m) => ({ label: m.fullName, sub: `Member · ${m.email}`, tab: 'members' as NavTab })),
        ...meetings
          .filter((mt) => mt.meetingTitle.toLowerCase().includes(trimmedQuery))
          .slice(0, 2)
          .map((mt) => ({ label: mt.meetingTitle, sub: `Meeting · ${mt.meetingDate}`, tab: 'meetings' as NavTab })),
      ]
    : [];

  const notifications = [
    ...meetings
      .filter((m) => m.status === 'Upcoming')
      .slice(0, 3)
      .map((m) => ({
        title: m.meetingTitle,
        meta: `${m.meetingDate} at ${m.meetingTime} · ${m.location}`,
        tab: 'meetings' as NavTab,
      })),
    ...(dashboard?.recentDiscussions.slice(0, 2).map((d) => ({
      title: d.topic,
      meta: `Discussion by ${d.memberName} · ${d.bookTitle}`,
      tab: 'discussions' as NavTab,
    })) ?? []),
  ];

  const initials = currentMember.fullName
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#0D1117] text-[#F5F0E8] flex">
      {/* Persistent Left Sidebar (Desktop) */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#151C26] border-r border-white/[0.08] p-5 sticky top-0 h-screen">
        <div className="px-2 pb-6 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5 text-[#E7A65B]">
            <BookMarked className="w-5 h-5" />
            <span className="font-serif text-2xl font-semibold text-[#F5F0E8] tracking-tight">
              BookVerse
            </span>
          </div>
          <p className="mt-1 text-xs text-[#A6AFB9]">Discover Books. Share Ideas.</p>
        </div>

        <nav className="mt-5 flex-1 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#E7A65B]/15 text-[#E7A65B] font-semibold'
                    : 'text-[#A6AFB9] hover:text-[#F5F0E8] hover:bg-white/[0.04]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm text-[#A6AFB9] hover:text-red-300 hover:bg-white/[0.04] transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-[#151C26] border-r border-white/[0.08] p-5 flex flex-col">
            <div className="flex items-center justify-between pb-5 border-b border-white/[0.08]">
              <span className="font-serif text-xl font-semibold text-[#F5F0E8]">BookVerse</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-[#A6AFB9]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="mt-4 flex-1 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm ${
                      activeTab === item.id
                        ? 'bg-[#E7A65B]/15 text-[#E7A65B] font-semibold'
                        : 'text-[#A6AFB9]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 text-sm text-[#A6AFB9]"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
          <div className="flex-1 bg-black/60" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-[#0D1117]/95 backdrop-blur border-b border-white/[0.08] px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-lg bg-[#151C26] text-[#F5F0E8]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-xs text-[#A6AFB9] whitespace-nowrap truncate">
              <span>BookVerse</span>
              <span className="mx-2">/</span>
              <span className="text-[#F5F0E8] font-medium">{currentTabLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Global Search */}
            <div className="relative hidden md:block w-72">
              <Search className="w-4 h-4 text-[#A6AFB9] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Global search books, members..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-[#151C26] border border-white/[0.1] text-[#F5F0E8] placeholder:text-[#A6AFB9]/60 focus:outline-none focus:border-[#E7A65B]"
              />
              {searchMatches.length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-[#1B2532] border border-white/[0.12] divide-y divide-white/[0.06] z-40">
                  {searchMatches.map((match, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setActiveTab(match.tab);
                        setGlobalSearch('');
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-white/[0.04] transition-colors"
                    >
                      <p className="text-xs font-medium text-[#F5F0E8] truncate">{match.label}</p>
                      <p className="text-[11px] text-[#A6AFB9]">{match.sub}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen((prev) => !prev)}
                aria-label="Club notifications"
                className="p-2 rounded-lg bg-[#151C26] border border-white/[0.08] text-[#A6AFB9] hover:text-[#E7A65B] transition-colors"
              >
                <Bell className="w-4 h-4" />
              </button>
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl bg-[#1B2532] border border-white/[0.12] p-4 space-y-3 z-40">
                  <div className="flex items-center justify-between">
                    <p className="font-serif text-sm font-semibold text-[#F5F0E8]">Club Alerts</p>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-xs text-[#A6AFB9] hover:text-[#F5F0E8]"
                    >
                      Close
                    </button>
                  </div>
                  <div className="divide-y divide-white/[0.06]">
                    {notifications.map((n, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setActiveTab(n.tab);
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left py-2.5 hover:text-[#E7A65B] transition-colors"
                      >
                        <p className="text-xs font-medium text-[#F5F0E8] line-clamp-1">{n.title}</p>
                        <p className="text-[11px] text-[#A6AFB9] mt-0.5 line-clamp-1">{n.meta}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Active User Profile */}
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="flex items-center gap-2.5 pl-2 pr-1 py-1 rounded-lg hover:bg-[#151C26] transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-[#E7A65B] text-[#0D1117] text-xs font-bold flex items-center justify-center shrink-0">
                {initials}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-medium text-[#F5F0E8] whitespace-nowrap">{currentMember.fullName}</p>
                <p className="text-[11px] text-[#A6AFB9]">{currentMember.role}</p>
              </div>
            </button>
          </div>
        </header>

        {/* Active Module Viewport */}
        <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              data={dashboard}
              currentMember={currentMember}
              onNavigate={(tab) => setActiveTab(tab as NavTab)}
            />
          )}
          {activeTab === 'members' && (
            <MembersView members={members} onRefresh={refreshAll} onToast={showToast} />
          )}
          {activeTab === 'books' && (
            <BooksView books={books} onRefresh={refreshAll} onToast={showToast} />
          )}
          {activeTab === 'meetings' && (
            <MeetingsView
              meetings={meetings}
              books={books}
              members={members}
              currentMember={currentMember}
              onRefresh={refreshAll}
              onToast={showToast}
            />
          )}
          {activeTab === 'discussions' && (
            <DiscussionsView
              meetings={meetings}
              currentMember={currentMember}
              onRefreshDashboard={refreshAll}
              onToast={showToast}
            />
          )}
          {activeTab === 'reading-activity' && (
            <ReadingActivityView
              activities={activities}
              books={books}
              currentMember={currentMember}
              onRefresh={refreshAll}
              onToast={showToast}
            />
          )}
          {activeTab === 'reports' && (
            <ReportsView dashboard={dashboard} meetings={meetings} onToast={showToast} />
          )}
          {activeTab === 'settings' && (
            <SettingsView
              currentMember={currentMember}
              onMemberUpdated={(updated) => {
                setCurrentMember(updated);
                localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
                refreshAll();
              }}
              onToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Toast Feedback */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl border text-xs font-medium shadow-lg ${
            toast.isError
              ? 'bg-red-950/90 border-red-500/40 text-red-100'
              : 'bg-[#1B2532] border-[#E7A65B]/50 text-[#F5F0E8]'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
