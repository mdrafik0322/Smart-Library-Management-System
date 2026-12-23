import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { transactionApi } from '../api/transactionApi';
import { fineApi } from '../api/fineApi';
import { formatDate } from '../utils/dateUtils';
import { BookOpen, Clock, AlertCircle, Shield } from 'lucide-react';

export default function Profile() {
  const { user } = useAuth();

  const { data: historyData, isLoading } = useQuery({
    queryKey: ['my-history'],
    queryFn:  () => transactionApi.getMyHistory(),
  });
  const { data: fineData } = useQuery({
    queryKey: ['my-fines'],
    queryFn:  () => fineApi.getMy(),
  });

  const history   = historyData?.data ?? [];
  const fines     = fineData?.data ?? [];
  const totalFine = fines.reduce((s,f) => s + (f.finePaid ? 0 : Number(f.fineAmount)), 0);

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <div className="bg-ink-800 border border-ink-700 rounded-xl p-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center text-2xl font-display font-bold text-ink-950">
            {user?.name?.[0]}
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-parchment-50">{user?.name}</h1>
            <p className="text-muted-fg text-sm">{user?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <Shield size={12} className="text-gold-400"/>
              <span className="text-xs font-medium text-gold-400 bg-gold-500/10 border border-gold-500/20 px-2 py-0.5 rounded-full">{user?.role}</span>
            </div>
          </div>
        </div>
      </div>

      {totalFine > 0 && (
        <div className="bg-crimson-500/8 border border-crimson-500/20 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle size={18} className="text-crimson-400 shrink-0"/>
          <div className="flex-1">
            <p className="text-sm font-medium text-crimson-300">You have ₹{totalFine} in pending fines</p>
            <p className="text-xs text-muted-fg mt-0.5">Clear fines at the library counter to issue new books.</p>
          </div>
        </div>
      )}

      <div className="bg-ink-800 border border-ink-700 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-ink-700 flex items-center gap-2">
          <Clock size={15} className="text-muted-fg"/>
          <h2 className="font-display font-semibold text-parchment-100">Borrowing History</h2>
          <span className="ml-auto text-xs text-muted-fg bg-ink-700 px-2.5 py-1 rounded-full">{history.length} total</span>
        </div>

        {isLoading ? (
          <div className="p-5 space-y-4">{[...Array(4)].map((_,i)=><div key={i} className="h-14 bg-ink-700 rounded-lg animate-pulse"/>)}</div>
        ) : history.length === 0 ? (
          <div className="py-16 text-center">
            <BookOpen size={32} className="text-ink-600 mx-auto mb-2"/>
            <p className="text-muted-fg text-sm">No borrowing history yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink-700 bg-ink-900/40">
                  {['Book','Issue Date','Due Date','Return Date','Fine','Status'].map(h=>(
                    <th key={h} className="text-left px-5 py-3 text-xs font-medium text-muted-fg uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-700/50">
                {history.map(t=>(
                  <tr key={t.transactionId} className="hover:bg-ink-700/20 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="text-parchment-100 font-medium max-w-[200px] truncate">{t.bookTitle}</p>
                      <p className="text-xs text-muted-fg">{t.authorName}</p>
                    </td>
                    <td className="px-5 py-3.5 text-muted-fg whitespace-nowrap">{formatDate(t.issueDate)}</td>
                    <td className="px-5 py-3.5 text-muted-fg whitespace-nowrap">{formatDate(t.dueDate)}</td>
                    <td className="px-5 py-3.5 text-muted-fg whitespace-nowrap">{t.returnDate?formatDate(t.returnDate):<span className="text-gold-400 font-medium">Active</span>}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {t.fineAmount>0
                        ? <span className={`font-mono font-medium ${t.finePaid?'text-sage-400 line-through':'text-crimson-400'}`}>₹{t.fineAmount}</span>
                        : <span className="text-ink-600">—</span>
                      }
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                        t.status==='RETURNED'?'bg-sage-500/10 text-sage-400 border-sage-500/20':
                        t.status==='OVERDUE' ?'bg-crimson-500/10 text-crimson-400 border-crimson-500/20':
                        'bg-gold-500/10 text-gold-400 border-gold-500/20'}`}>
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
