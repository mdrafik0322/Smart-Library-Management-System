import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardApi } from '../api/dashboardApi';
import { BookOpen, Clock, AlertTriangle, BookMarked, TrendingUp, ArrowUpRight } from 'lucide-react';
import { formatDate, daysUntilDue, isOverdue } from '../utils/dateUtils';

function MetricCard({ icon: Icon, label, value, accent = 'gold', trend, loading }) {
  const styles = {
    gold:    'text-gold-400 bg-gold-500/10',
    sage:    'text-sage-400 bg-sage-500/10',
    crimson: 'text-crimson-400 bg-crimson-500/10',
    blue:    'text-blue-400 bg-blue-500/10',
  };
  if (loading) return (
    <div className="bg-ink-800 border border-ink-700 rounded-xl p-5 animate-pulse">
      <div className="w-10 h-10 rounded-lg bg-ink-700 mb-4" />
      <div className="h-7 w-16 bg-ink-700 rounded mb-2" />
      <div className="h-4 w-24 bg-ink-700 rounded" />
    </div>
  );
  return (
    <div className="bg-ink-800 border border-ink-700 rounded-xl p-5 hover:border-ink-600 hover:shadow-card-hover transition-all duration-200">
      <div className={`inline-flex p-2.5 rounded-lg ${styles[accent]} mb-4`}>
        <Icon size={18} />
      </div>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-2xl font-display font-bold text-parchment-50">{value}</p>
          <p className="text-sm text-muted-fg mt-0.5">{label}</p>
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-medium ${trend >= 0 ? 'text-sage-400' : 'text-crimson-400'}`}>
            <TrendingUp size={12} className={trend < 0 ? 'rotate-180' : ''} />
            {Math.abs(trend)}%
          </div>
        )}
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats,       setStats]      = useState(null);
  const [issuedBooks, setIssued]     = useState([]);
  const [loading,     setLoading]    = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [sr, br] = await Promise.all([dashboardApi.getStats(), dashboardApi.getIssuedBooks()]);
        setStats(sr.data);
        setIssued(br.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  const overdueBooks = issuedBooks.filter(b => isOverdue(b.dueDate));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-parchment-50">
            Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-muted-fg text-sm mt-1">Here's your library overview for today.</p>
        </div>
        <Link to="/books" className="flex items-center gap-1.5 text-sm text-gold-400 hover:text-gold-300 transition-colors">
          Browse catalog <ArrowUpRight size={14}/>
        </Link>
      </div>

      {overdueBooks.length > 0 && (
        <div className="bg-crimson-500/8 border border-crimson-500/20 rounded-xl p-4 flex gap-3">
          <AlertTriangle size={18} className="text-crimson-400 mt-0.5 shrink-0"/>
          <div>
            <p className="text-sm font-medium text-crimson-300">
              {overdueBooks.length} overdue book{overdueBooks.length > 1 ? 's' : ''} — fines accumulating
            </p>
            <div className="mt-2 space-y-1">
              {overdueBooks.slice(0,3).map(b => (
                <p key={b.transactionId} className="text-xs text-muted-fg">
                  <span className="text-parchment-100">{b.bookTitle}</span>
                  {' — '}{Math.abs(daysUntilDue(b.dueDate))} days overdue
                  {b.currentFine ? ` · ₹${b.currentFine} accrued` : ''}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard icon={BookOpen}     label="Books Issued"   value={stats?.issuedCount ?? '—'}        accent="gold"    loading={loading} trend={5}/>
        <MetricCard icon={Clock}        label="Due This Week"  value={stats?.dueSoonCount ?? '—'}       accent="sage"    loading={loading}/>
        <MetricCard icon={AlertTriangle} label="Overdue"       value={overdueBooks.length}              accent="crimson" loading={loading}/>
        <MetricCard icon={BookMarked}   label="Reservations"   value={stats?.reservationCount ?? '—'}   accent="blue"    loading={loading}/>
      </div>

      <div className="bg-ink-800 border border-ink-700 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-ink-700 flex items-center justify-between">
          <h2 className="font-display font-semibold text-parchment-100">Currently Issued</h2>
          <span className="text-xs text-muted-fg bg-ink-700 px-2.5 py-1 rounded-full">{issuedBooks.length} books</span>
        </div>

        {loading ? (
          <div className="p-5 space-y-3">
            {[...Array(3)].map((_,i) => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="w-10 h-14 bg-ink-700 rounded"/>
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-4 bg-ink-700 rounded w-3/4"/>
                  <div className="h-3 bg-ink-700 rounded w-1/2"/>
                </div>
              </div>
            ))}
          </div>
        ) : issuedBooks.length === 0 ? (
          <div className="py-16 text-center">
            <BookOpen size={36} className="text-ink-600 mx-auto mb-3"/>
            <p className="text-muted-fg text-sm">No books currently issued</p>
            <Link to="/books" className="text-gold-400 text-sm hover:text-gold-300 mt-2 inline-block">Browse catalog →</Link>
          </div>
        ) : (
          <div className="divide-y divide-ink-700/60">
            {issuedBooks.map(book => {
              const due = daysUntilDue(book.dueDate);
              const overdue = due < 0;
              return (
                <div key={book.transactionId} className="flex items-center gap-4 px-5 py-3.5 hover:bg-ink-700/30 transition-colors">
                  <div className="w-10 h-14 rounded bg-gradient-to-br from-ink-700 to-ink-600 border border-ink-600 shrink-0 flex items-center justify-center">
                    <BookOpen size={14} className="text-muted-fg"/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-parchment-100 truncate">{book.bookTitle}</p>
                    <p className="text-xs text-muted-fg mt-0.5">{book.authorName}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`text-xs font-medium ${overdue ? 'text-crimson-400' : due <= 3 ? 'text-gold-400' : 'text-muted-fg'}`}>
                      {overdue ? `${Math.abs(due)}d overdue` : due === 0 ? 'Due today' : `${due}d left`}
                    </p>
                    <p className="text-xs text-muted-fg mt-0.5">{formatDate(book.dueDate)}</p>
                  </div>
                  {overdue && (
                    <span className="text-xs bg-crimson-500/15 text-crimson-400 border border-crimson-500/20 px-2 py-0.5 rounded-full shrink-0">
                      ₹{book.currentFine ?? calcFinePreview(book.dueDate)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
