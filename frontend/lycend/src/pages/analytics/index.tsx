import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@providers/AuthContext';
import { graphqlRequest } from '@shared/services/graphql';
import { TopBar } from '@ui/layout/TopBar';
import {
  Users,
  Music,
  ListMusic,
  Heart,
  UserPlus,
  TrendingUp,
  Shield,
  Activity,
  BarChart2,
} from 'lucide-react';

/* ─── Types ─── */
interface AnalyticsData {
  totalUsers: number;
  totalPlaylists: number;
  totalSongs: number;
  totalFollows: number;
  newUsersThisWeek: number;
  weeklyGrowth: number[];
  recentUsers: {
    id: string;
    email: string;
    username: string;
    avatar?: string;
    role: string;
    createdAt: string;
  }[];
}

/* ─── Stat Card ─── */
function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  gradient,
  delay = 0,
}: {
  icon: any;
  label: string;
  value: number | string;
  sub?: string;
  gradient: string;
  delay?: number;
}) {
  const [displayed, setDisplayed] = useState(0);
  const numVal = typeof value === 'number' ? value : 0;

  useEffect(() => {
    if (!numVal) return;
    let start = 0;
    const step = Math.ceil(numVal / 40);
    const timer = setInterval(() => {
      start += step;
      if (start >= numVal) {
        setDisplayed(numVal);
        clearInterval(timer);
      } else {
        setDisplayed(start);
      }
    }, 20);
    return () => clearInterval(timer);
  }, [numVal]);

  return (
    <div
      className="relative rounded-2xl p-6 overflow-hidden group"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        animationDelay: `${delay}ms`,
      }}
    >
      {/* Glow background */}
      <div
        className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 ${gradient}`}
      />

      <div className={`inline-flex p-3 rounded-xl mb-4 ${gradient}`}>
        <Icon size={22} className="text-white" />
      </div>

      <p className="text-[var(--color-text-subdued)] text-xs font-black uppercase tracking-widest mb-1">
        {label}
      </p>
      <p className="text-4xl font-black text-white tracking-tight">
        {typeof value === 'number' ? displayed.toLocaleString() : value}
      </p>
      {sub && (
        <p className="text-[var(--color-text-subdued)] text-xs mt-2">{sub}</p>
      )}
    </div>
  );
}

/* ─── Bar Chart ─── */
function MiniBarChart({ data, labels }: { data: number[]; labels: string[] }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex items-end gap-3 h-32">
      {data.map((val, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <span className="text-[10px] text-[var(--color-text-subdued)] font-bold">
            {val}
          </span>
          <div
            className="w-full rounded-t-md bg-gradient-to-t from-purple-600 to-pink-500 transition-all duration-700"
            style={{ height: `${(val / max) * 100}%`, minHeight: val > 0 ? 4 : 0 }}
          />
          <span className="text-[9px] text-[var(--color-text-subdued)] uppercase tracking-wider">
            {labels[i]}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ─── Role Badge ─── */
function RoleBadge({ role }: { role: string }) {
  const styles: Record<string, string> = {
    admin: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    moderator: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    user: 'bg-white/5 text-white/40 border-white/10',
  };
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${styles[role] || styles.user}`}
    >
      {role}
    </span>
  );
}

/* ─── Main Page ─── */
export default function AnalyticsDashboard() {
  const { user, isAdmin, accessToken, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Redirect non-admins
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/login');
      return;
    }
    if (!isAdmin) {
      navigate('/');
    }
  }, [authLoading, user, isAdmin, navigate]);

  // Fetch analytics
  useEffect(() => {
    if (!isAdmin || !accessToken) return;

    async function load() {
      setLoading(true);
      try {
        const res = await graphqlRequest<{ analyticsData: string }>(
          `query { analyticsData }`,
          {},
          accessToken!,
        );
        setData(JSON.parse(res.analyticsData));
      } catch (err: any) {
        setError(err.message || 'Erro ao carregar analytics');
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [isAdmin, accessToken]);

  /* Loading auth */
  if (authLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-[var(--color-background)]">
        <div className="w-10 h-10 rounded-full border-2 border-purple-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  /* Not admin */
  if (!isAdmin) return null;

  const weekLabels = ['Sem −3', 'Sem −2', 'Sem −1', 'Esta sem.'];

  return (
    <div className="h-full w-full flex flex-col bg-[var(--color-background)] overflow-hidden">
      {/* TopBar */}
      <div className="relative">
        <TopBar backgroundOpacity={1} className="w-full z-20" />
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        <div className="pt-24 px-6 pb-12 max-w-7xl mx-auto">

          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600">
              <BarChart2 size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white tracking-tighter">
                Analytics Dashboard
              </h1>
              <p className="text-[var(--color-text-subdued)] text-sm mt-0.5 flex items-center gap-2">
                <Shield size={12} className="text-purple-400" />
                Área restrita — acesso admin
              </p>
            </div>
          </div>

          {loading ? (
            /* Skeleton */
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="h-40 rounded-2xl bg-white/5 animate-pulse"
                  style={{ animationDelay: `${i * 80}ms` }}
                />
              ))}
            </div>
          ) : error ? (
            <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 font-bold">
              ⚠️ {error}
            </div>
          ) : data ? (
            <>
              {/* ── STAT CARDS ── */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
                <StatCard
                  icon={Users}
                  label="Utilizadores"
                  value={data.totalUsers}
                  gradient="bg-gradient-to-br from-purple-600 to-indigo-600"
                  delay={0}
                />
                <StatCard
                  icon={Music}
                  label="Músicas"
                  value={data.totalSongs}
                  gradient="bg-gradient-to-br from-pink-600 to-rose-600"
                  delay={60}
                />
                <StatCard
                  icon={ListMusic}
                  label="Playlists"
                  value={data.totalPlaylists}
                  gradient="bg-gradient-to-br from-orange-500 to-amber-500"
                  delay={120}
                />
                <StatCard
                  icon={Heart}
                  label="Follows"
                  value={data.totalFollows}
                  gradient="bg-gradient-to-br from-red-600 to-rose-500"
                  delay={180}
                />
                <StatCard
                  icon={TrendingUp}
                  label="Novos / semana"
                  value={data.newUsersThisWeek}
                  gradient="bg-gradient-to-br from-emerald-600 to-teal-500"
                  delay={240}
                />
                <StatCard
                  icon={Activity}
                  label="Crescimento"
                  value={`+${data.weeklyGrowth[3] || 0}`}
                  sub="utilizadores esta semana"
                  gradient="bg-gradient-to-br from-cyan-600 to-blue-600"
                  delay={300}
                />
              </div>

              {/* ── BOTTOM ROW ── */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Weekly Growth Chart */}
                <div
                  className="rounded-2xl p-6"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  <div className="flex items-center gap-2 mb-6">
                    <TrendingUp size={16} className="text-purple-400" />
                    <h2 className="text-sm font-black text-white uppercase tracking-widest">
                      Crescimento Semanal
                    </h2>
                  </div>
                  <MiniBarChart data={data.weeklyGrowth} labels={weekLabels} />
                </div>

                {/* Recent Users */}
                <div
                  className="lg:col-span-2 rounded-2xl p-6"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  <div className="flex items-center gap-2 mb-5">
                    <UserPlus size={16} className="text-pink-400" />
                    <h2 className="text-sm font-black text-white uppercase tracking-widest">
                      Últimos Utilizadores
                    </h2>
                  </div>

                  <div className="flex flex-col gap-2">
                    {data.recentUsers.length === 0 ? (
                      <p className="text-[var(--color-text-subdued)] text-sm">
                        Sem utilizadores registados.
                      </p>
                    ) : (
                      data.recentUsers.map((u) => (
                        <div
                          key={u.id}
                          className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors"
                        >
                          {/* Avatar */}
                          {u.avatar ? (
                            <img
                              src={u.avatar}
                              alt={u.username}
                              className="w-9 h-9 rounded-full object-cover border border-white/10 shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center shrink-0">
                              <span className="text-white font-black text-xs">
                                {(u.username || u.email).charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-bold truncate">
                              {u.username || u.email.split('@')[0]}
                            </p>
                            <p className="text-[var(--color-text-subdued)] text-xs truncate">
                              {u.email}
                            </p>
                          </div>

                          {/* Role + Date */}
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <RoleBadge role={u.role} />
                            <span className="text-[10px] text-[var(--color-text-subdued)]">
                              {new Date(u.createdAt).toLocaleDateString('pt-PT', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
