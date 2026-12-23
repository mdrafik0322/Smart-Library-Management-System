import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { transactionApi } from '../api/transactionApi';
import { fineApi } from '../api/fineApi';
import { reservationApi } from '../api/reservationApi';
import { formatDate } from '../utils/dateUtils';
import { ArrowLeftRight, ReceiptText, BookMarked, TrendingUp, Search, RefreshCw, Download, CheckCircle2, XCircle, ChevronDown, AlertTriangle } from 'lucide-react';

const TABS = [
  { id: 'transactions', label: 'Transactions',    icon: ArrowLeftRight },
  { id: 'fines',        label: 'Fine Management', icon: ReceiptText    },
  { id: 'reservations', label: 'Reservations',    icon: BookMarked     },
  { id: 'stats',        label: 'Overview',        icon: TrendingUp     },
];

function TxnStatusBadge({ status }) {
  const s = { ISSUED:'bg-gold-500/10 text-gold-400 border-gold-500/20', RETURNED:'bg-sage-500/10 text-sage-400 border-sage-500/20', OVERDUE:'bg-crimson-500/10 text-crimson-400 border-crimson-500/20', LOST:'bg-ink-700 text-muted-fg border-ink-600' };
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${s[status]||s.LOST}`}>{status}</span>;
}

function TransactionTab() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [page,   setPage]   = useState(0);
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-txns', search, status, page],
    queryFn:  () => transactionApi.getAll({ q: search, status: status === 'ALL' ? '' : status, page, size: 15 }),
  });
  const txns  = data?.data?.content ?? [];
  const total = data?.data?.totalElements ?? 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-fg"/>
          <input value={search} onChange={e=>{setSearch(e.target.value);setPage(0);}} placeholder="Search member, book, ID…"
            className="w-full pl-10 pr-4 py-2.5 bg-ink-800 border border-ink-700 rounded-lg text-sm text-parchment-100 placeholder:text-ink-600 focus:outline-none focus:border-gold-500/50 focus:ring-2 focus:ring-gold-500/20"/>
        </div>
        <select value={status} onChange={e=>{setStatus(e.target.value);setPage(0);}} className="px-3 py-2.5 bg-ink-800 border border-ink-700 rounded-lg text-sm text-parchment-100 focus:outline-none">
          {['ALL','ISSUED','RETURNED','OVERDUE','LOST'].map(s=><option key={s}>{s}</option>)}
        </select>
        <button onClick={()=>refetch()} className="flex items-center gap-2 px-4 py-2.5 bg-ink-800 border border-ink-700 rounded-lg text-sm text-muted-fg hover:text-parchment-100 transition-colors"><RefreshCw size={14}/>Refresh</button>
      </div>
      <div className="bg-ink-800 border border-ink-700 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-700 bg-ink-900/50">
                {['ID','Member','Book','Issue Date','Due Date','Return','Fine','Status'].map(h=>(
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-fg uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-700/50">
              {isLoading ? [...Array(8)].map((_,i)=>(
                <tr key={i}>{[...Array(8)].map((_,j)=><td key={j} className="px-4 py-3"><div className="h-4 bg-ink-700 rounded animate-pulse w-20"/></td>)}</tr>
              )) : txns.length===0 ? (
                <tr><td colSpan={8} className="text-center py-16 text-muted-fg"><ArrowLeftRight size={32} className="mx-auto mb-2 text-ink-600"/>No transactions found</td></tr>
              ) : txns.map(t=>(
                <tr key={t.transactionId} className="hover:bg-ink-700/25 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-muted-fg">#{t.transactionId}</td>
                  <td className="px-4 py-3"><p className="font-medium text-parchment-100 whitespace-nowrap">{t.memberName}</p><p className="text-xs text-muted-fg">{t.memberEmail}</p></td>
                  <td className="px-4 py-3 max-w-[180px]"><p className="text-parchment-100 truncate">{t.bookTitle}</p></td>
                  <td className="px-4 py-3 text-muted-fg whitespace-nowrap">{formatDate(t.issueDate)}</td>
                  <td className="px-4 py-3 whitespace-nowrap"><span className={t.isOverdue?'text-crimson-400 font-medium':'text-muted-fg'}>{formatDate(t.dueDate)}</span></td>
                  <td className="px-4 py-3 text-muted-fg whitespace-nowrap">{t.returnDate?formatDate(t.returnDate):<span className="text-ink-600">—</span>}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{t.fineAmount>0?<span className="text-crimson-400 font-medium font-mono">₹{t.fineAmount}</span>:<span className="text-ink-600">—</span>}</td>
                  <td className="px-4 py-3"><TxnStatusBadge status={t.status}/></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {total>0&&(
          <div className="border-t border-ink-700 px-4 py-3 flex items-center justify-between text-xs text-muted-fg">
            <span>Showing {page*15+1}–{Math.min((page+1)*15,total)} of {total.toLocaleString()}</span>
            <div className="flex gap-2">
              <button onClick={()=>setPage(p=>Math.max(0,p-1))} disabled={page===0} className="px-3 py-1.5 bg-ink-700 rounded-lg hover:bg-ink-600 disabled:opacity-40 transition-colors">← Prev</button>
              <button onClick={()=>setPage(p=>p+1)} disabled={(page+1)*15>=total} className="px-3 py-1.5 bg-ink-700 rounded-lg hover:bg-ink-600 disabled:opacity-40 transition-colors">Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function FineManagementTab() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [paid,   setPaid]   = useState('UNPAID');
  const [selected, setSelected] = useState(null);
  const [payModal, setPayModal] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-fines', search, paid],
    queryFn:  () => fineApi.getAll({ q: search, paid }),
  });
  const fines = data?.data ?? [];

  const waiveMutation = useMutation({
    mutationFn: (id) => fineApi.waive(id),
    onSuccess: () => { qc.invalidateQueries(['admin-fines']); setSelected(null); },
  });

  const downloadReport = async () => {
    try {
      const from = new Date(); from.setDate(1);
      const res = await fineApi.downloadReport(from.toISOString().slice(0,10), new Date().toISOString().slice(0,10));
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a'); a.href=url; a.download=`fines-${Date.now()}.pdf`; a.click();
      window.URL.revokeObjectURL(url);
    } catch(e) { console.error(e); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-fg"/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search member or book…"
            className="w-full pl-10 pr-4 py-2.5 bg-ink-800 border border-ink-700 rounded-lg text-sm text-parchment-100 placeholder:text-ink-600 focus:outline-none focus:border-gold-500/50"/>
        </div>
        <div className="flex bg-ink-800 border border-ink-700 rounded-lg p-0.5">
          {['UNPAID','PAID','ALL'].map(v=>(
            <button key={v} onClick={()=>setPaid(v)} className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${paid===v?'bg-gold-500/15 text-gold-400':'text-muted-fg hover:text-parchment-100'}`}>{v}</button>
          ))}
        </div>
        <button onClick={downloadReport} className="flex items-center gap-2 px-4 py-2.5 bg-sage-500/15 border border-sage-500/20 text-sage-400 rounded-lg text-sm hover:bg-sage-500/25 transition-colors">
          <Download size={14}/> PDF Report
        </button>
      </div>

      {isLoading ? <div className="space-y-3">{[...Array(5)].map((_,i)=><div key={i} className="h-20 bg-ink-800 border border-ink-700 rounded-xl animate-pulse"/>)}</div>
      : fines.length===0 ? (
        <div className="py-20 text-center"><CheckCircle2 size={36} className="text-sage-500/50 mx-auto mb-3"/><p className="text-parchment-100 font-medium">No fines to display</p></div>
      ) : (
        <div className="space-y-3">
          {fines.map(fine=>(
            <div key={fine.transactionId} className={`bg-ink-800 border rounded-xl overflow-hidden transition-all ${selected===fine.transactionId?'border-gold-500/30':'border-ink-700 hover:border-ink-600'}`}>
              <div className="flex items-center gap-4 px-5 py-4 cursor-pointer" onClick={()=>setSelected(selected===fine.transactionId?null:fine.transactionId)}>
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-ink-600 to-ink-700 flex items-center justify-center text-sm font-bold text-parchment-200 shrink-0">{fine.memberName?.[0]}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-sm text-parchment-100">{fine.memberName}</p>
                    <span className="text-xs text-muted-fg">·</span>
                    <p className="text-xs text-muted-fg truncate">{fine.bookTitle}</p>
                  </div>
                  <p className="text-xs text-muted-fg mt-0.5">Overdue by <span className="text-crimson-400 font-medium">{fine.overdueDays} days</span> · Due {formatDate(fine.dueDate)}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-lg font-display font-bold text-crimson-400">₹{fine.fineAmount}</p>
                  <p className="text-xs text-muted-fg">{fine.finePaid?'Paid':'Pending'}</p>
                </div>
                <ChevronDown size={16} className={`text-muted-fg transition-transform shrink-0 ${selected===fine.transactionId?'rotate-180':''}`}/>
              </div>
              {selected===fine.transactionId && !fine.finePaid && (
                <div className="border-t border-ink-700 px-5 py-3 bg-ink-900/40 flex items-center gap-3 flex-wrap">
                  <p className="text-xs text-muted-fg flex-1">Transaction #{fine.transactionId}</p>
                  <button onClick={()=>waiveMutation.mutate(fine.transactionId)} disabled={waiveMutation.isLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-ink-700 text-muted-fg hover:text-parchment-100 border border-ink-600 transition-colors disabled:opacity-60">
                    <XCircle size={13}/> Waive Fine
                  </button>
                  <button onClick={()=>setPayModal(fine)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-sage-500/15 text-sage-400 border border-sage-500/20 hover:bg-sage-500/25 transition-colors">
                    <CheckCircle2 size={13}/> Collect Payment
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {payModal && <CollectFineModal fine={payModal} onClose={()=>setPayModal(null)} onSuccess={()=>{setPayModal(null);qc.invalidateQueries(['admin-fines']);}}/>}
    </div>
  );
}

function CollectFineModal({ fine, onClose, onSuccess }) {
  const [mode, setMode] = useState('CASH');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try { await fineApi.collect({ transactionId: fine.transactionId, paymentMode: mode, remarks }); onSuccess(); }
    catch(e) { console.error(e); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-ink-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-ink-800 border border-ink-700 rounded-2xl w-full max-w-md shadow-card-hover animate-slide-up">
        <div className="flex items-center justify-between px-6 py-5 border-b border-ink-700">
          <div>
            <h2 className="font-display font-semibold text-parchment-50">Collect Fine Payment</h2>
            <p className="text-xs text-muted-fg mt-0.5">{fine.memberName} · {fine.bookTitle}</p>
          </div>
          <button onClick={onClose} className="text-muted-fg hover:text-parchment-100 transition-colors"><XCircle size={18}/></button>
        </div>
        <div className="px-6 py-5 space-y-5">
          <div className="bg-crimson-500/8 border border-crimson-500/20 rounded-xl p-4 text-center">
            <p className="text-xs text-muted-fg uppercase tracking-wide mb-1">Amount Due</p>
            <p className="font-display text-4xl font-bold text-crimson-400">₹{fine.fineAmount}</p>
            <p className="text-xs text-muted-fg mt-1">{fine.overdueDays} days overdue</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-parchment-100 mb-2">Payment Mode</label>
            <div className="grid grid-cols-4 gap-2">
              {['CASH','UPI','CARD','WAIVED'].map(m=>(
                <button key={m} onClick={()=>setMode(m)}
                  className={`py-2 rounded-lg text-xs font-medium border transition-all ${mode===m?'bg-gold-500/15 text-gold-400 border-gold-500/30':'bg-ink-700 text-muted-fg border-ink-600 hover:text-parchment-100'}`}>
                  {m==='WAIVED'?'🎁 Waive':m}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-parchment-100 mb-1.5">Remarks (optional)</label>
            <textarea value={remarks} onChange={e=>setRemarks(e.target.value)} rows={2} placeholder="Add notes…"
              className="w-full px-4 py-2.5 bg-ink-900 border border-ink-700 rounded-lg text-sm text-parchment-100 placeholder:text-ink-600 focus:outline-none focus:border-gold-500/50 resize-none"/>
          </div>
        </div>
        <div className="flex gap-3 px-6 pb-6">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-lg text-sm text-muted-fg bg-ink-700 border border-ink-600 hover:text-parchment-100 transition-colors">Cancel</button>
          <button onClick={handleSubmit} disabled={loading}
            className="flex-1 py-2.5 rounded-lg text-sm font-medium bg-gradient-to-r from-gold-500 to-gold-600 text-ink-950 hover:from-gold-400 hover:to-gold-500 transition-all disabled:opacity-60">
            {loading?'Processing…':mode==='WAIVED'?'Waive Fine':'Confirm Payment'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ReservationQueueTab() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['admin-reservations'], queryFn: () => reservationApi.getAll(), refetchInterval: 30000 });
  const reservations = data?.data ?? [];
  const grouped = reservations.reduce((acc,r)=>{ if(!acc[r.bookId]) acc[r.bookId]={bookTitle:r.bookTitle,bookId:r.bookId,items:[]}; acc[r.bookId].items.push(r); return acc; },{});

  const cancelMutation = useMutation({
    mutationFn: (id) => reservationApi.cancel(id),
    onSuccess: () => qc.invalidateQueries(['admin-reservations']),
  });

  const statusStyles = { PENDING:'bg-gold-500/10 text-gold-400 border-gold-500/20', NOTIFIED:'bg-blue-500/10 text-blue-400 border-blue-500/20', FULFILLED:'bg-sage-500/10 text-sage-400 border-sage-500/20', CANCELLED:'bg-ink-700 text-muted-fg border-ink-600', EXPIRED:'bg-ink-700 text-muted-fg border-ink-600' };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-fg">{reservations.length} active reservation{reservations.length!==1?'s':''} across {Object.keys(grouped).length} books</p>
      {isLoading ? <div className="space-y-4">{[...Array(3)].map((_,i)=><div key={i} className="h-40 bg-ink-800 border border-ink-700 rounded-xl animate-pulse"/>)}</div>
      : Object.keys(grouped).length===0 ? (
        <div className="py-20 text-center"><BookMarked size={36} className="text-ink-600 mx-auto mb-3"/><p className="text-muted-fg text-sm">No active reservations</p></div>
      ) : Object.values(grouped).map(group=>(
        <div key={group.bookId} className="bg-ink-800 border border-ink-700 rounded-xl overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-ink-700 bg-ink-900/40">
            <div className="w-8 h-11 rounded bg-gradient-to-br from-ink-600 to-ink-700 border border-ink-600 shrink-0"/>
            <div className="flex-1">
              <p className="font-medium text-sm text-parchment-100">{group.bookTitle}</p>
              <p className="text-xs text-muted-fg mt-0.5">{group.items.length} in queue</p>
            </div>
          </div>
          <div className="divide-y divide-ink-700/50">
            {group.items.sort((a,b)=>a.queuePosition-b.queuePosition).map(res=>(
              <div key={res.reservationId} className="flex items-center gap-4 px-5 py-3 hover:bg-ink-700/20 transition-colors">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${res.queuePosition===1?'bg-gold-500/20 text-gold-400 border border-gold-500/30':'bg-ink-700 text-muted-fg'}`}>
                  {res.queuePosition}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-parchment-100">{res.memberName}</p>
                  <p className="text-xs text-muted-fg">{res.memberEmail}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${statusStyles[res.status]}`}>{res.status}</span>
                  <p className="text-xs text-muted-fg mt-1">Reserved {formatDate(res.reservedAt)}</p>
                </div>
                {!['CANCELLED','FULFILLED'].includes(res.status) && (
                  <button onClick={()=>cancelMutation.mutate(res.reservationId)} className="text-muted-fg hover:text-crimson-400 transition-colors shrink-0 p-1" title="Cancel">
                    <XCircle size={15}/>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function OverviewStatsTab() {
  const { data, isLoading } = useQuery({ queryKey: ['admin-stats'], queryFn: () => transactionApi.getAdminStats() });
  const s = data?.data;
  const metrics = [
    { label:'Total Members',       value:s?.totalMembers,        accent:'gold'    },
    { label:'Total Books',         value:s?.totalBooks,          accent:'sage'    },
    { label:'Currently Issued',    value:s?.issuedCount,         accent:'blue'    },
    { label:'Overdue Today',       value:s?.overdueCount,        accent:'crimson' },
    { label:'Fines Collected',     value:`₹${s?.finesCollected??0}`, accent:'sage' },
    { label:'Pending Fines',       value:`₹${s?.finesPending??0}`,   accent:'crimson'},
    { label:'Active Reservations', value:s?.reservationCount,    accent:'gold'    },
    { label:'Books This Month',    value:s?.newBooksThisMonth,   accent:'blue'    },
  ];
  const ac = { gold:'text-gold-400', sage:'text-sage-400', crimson:'text-crimson-400', blue:'text-blue-400' };
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map(m=>(
        <div key={m.label} className="bg-ink-800 border border-ink-700 rounded-xl p-5 hover:border-ink-600 transition-all">
          {isLoading ? <div className="animate-pulse space-y-3"><div className="h-7 w-16 bg-ink-700 rounded"/><div className="h-4 w-24 bg-ink-700 rounded"/></div>
          : <><p className={`text-2xl font-display font-bold ${ac[m.accent]}`}>{m.value??'—'}</p><p className="text-sm text-muted-fg mt-1">{m.label}</p></>}
        </div>
      ))}
    </div>
  );
}

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState('transactions');
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold text-parchment-50">Admin Panel</h1>
        <p className="text-muted-fg text-sm mt-1">Manage transactions, fines, and reservations</p>
      </div>
      <div className="flex gap-1 bg-ink-800 border border-ink-700 rounded-xl p-1 overflow-x-auto">
        {TABS.map(({id,label,icon:Icon})=>(
          <button key={id} onClick={()=>setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-150 flex-1 justify-center
              ${activeTab===id?'bg-gold-500/15 text-gold-400 border border-gold-500/20':'text-muted-fg hover:text-parchment-100 hover:bg-ink-700/50'}`}>
            <Icon size={15}/>{label}
          </button>
        ))}
      </div>
      <div className="animate-fade-in" key={activeTab}>
        {activeTab==='transactions' && <TransactionTab/>}
        {activeTab==='fines'        && <FineManagementTab/>}
        {activeTab==='reservations' && <ReservationQueueTab/>}
        {activeTab==='stats'        && <OverviewStatsTab/>}
      </div>
    </div>
  );
}
