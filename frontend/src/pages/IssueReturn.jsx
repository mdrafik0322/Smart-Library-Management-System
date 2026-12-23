import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { transactionApi } from '../api/transactionApi';
import { formatDate } from '../utils/dateUtils';
import { BookPlus, Undo2, Search, AlertTriangle, CheckCircle2, User, BookOpen, Calendar, AlertCircle, Info } from 'lucide-react';
import { addDays, format } from 'date-fns';

const issueSchema = z.object({
  memberId: z.string().min(1,'Member ID is required'),
  bookId:   z.string().min(1,'Book ID is required'),
  dueDate:  z.string().min(1,'Due date is required'),
});
const returnSchema = z.object({
  transactionId: z.string().min(1,'Transaction ID is required'),
});

const fieldCls = (err) => `w-full px-4 py-2.5 bg-ink-900 border rounded-lg text-sm text-parchment-100
  placeholder:text-ink-600 focus:outline-none focus:ring-2 transition-all
  ${err ? 'border-crimson-500/60 focus:ring-crimson-500/20' : 'border-ink-700 focus:border-gold-500/50 focus:ring-gold-500/20'}`;

const FieldError = ({ msg }) => (
  <p className="mt-1.5 text-xs text-crimson-400 flex items-center gap-1"><AlertCircle size={11}/>{msg}</p>
);
const LookupSpinner = ({ label }) => (
  <div className="mt-2 flex items-center gap-2 text-xs text-muted-fg">
    <div className="w-3 h-3 border border-muted-fg border-t-transparent rounded-full animate-spin"/>
    {label}
  </div>
);
const SpinnerIcon = () => <div className="w-4 h-4 border-2 border-ink-950 border-t-transparent rounded-full animate-spin"/>;

function IssueForm({ onSuccess }) {
  const [memberInfo, setMemberInfo] = useState(null);
  const [bookInfo,   setBookInfo]   = useState(null);
  const [lookingUp,  setLookingUp]  = useState(null);
  const defaultDue = format(addDays(new Date(), 14), 'yyyy-MM-dd');

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(issueSchema),
    defaultValues: { dueDate: defaultDue },
  });
  const dueDate = watch('dueDate');

  const lookupMember = async (id) => {
    if (!id) return; setLookingUp('member');
    try { const { data } = await transactionApi.lookupMember(id); setMemberInfo(data); }
    catch { setMemberInfo({ error: 'Member not found' }); }
    finally { setLookingUp(null); }
  };

  const lookupBook = async (q) => {
    if (!q) return; setLookingUp('book');
    try { const { data } = await transactionApi.lookupMember(q); setBookInfo(data); }
    catch { setBookInfo({ error: 'Book not found or unavailable' }); }
    finally { setLookingUp(null); }
  };

  const issueMutation = useMutation({
    mutationFn: (d) => transactionApi.issue({ memberId: Number(d.memberId), bookId: Number(d.bookId), dueDate: d.dueDate }),
    onSuccess: (res) => onSuccess(res.data),
  });

  return (
    <form onSubmit={handleSubmit(d => issueMutation.mutate(d))} noValidate>
      <div className="px-6 py-5 border-b border-ink-700">
        <h2 className="font-display font-semibold text-parchment-100">Issue Book to Member</h2>
        <p className="text-xs text-muted-fg mt-0.5">All fields required. Max 5 books per member.</p>
      </div>
      <div className="px-6 py-5 space-y-5">
        <div>
          <label className="block text-sm font-medium text-parchment-100 mb-1.5"><User size={13} className="inline mr-1.5 mb-0.5"/>Member ID</label>
          <input {...register('memberId')} onBlur={e => lookupMember(e.target.value)} placeholder="e.g. 42" className={fieldCls(errors.memberId)}/>
          {errors.memberId && <FieldError msg={errors.memberId.message}/>}
          {lookingUp === 'member' && <LookupSpinner label="Looking up member…"/>}
          {memberInfo && !memberInfo.error && (
            <div className="mt-2.5 flex items-center gap-3 bg-ink-900/60 border border-ink-700 rounded-lg px-4 py-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sage-500 to-sage-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                {memberInfo.name?.[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-parchment-100">{memberInfo.name}</p>
                <p className="text-xs text-muted-fg">{memberInfo.email} · {memberInfo.department}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-muted-fg">{memberInfo.activeBooksCount}/5 books</p>
                {memberInfo.hasPendingFine && <p className="text-xs text-crimson-400 font-medium mt-0.5">₹{memberInfo.pendingFineAmount} fine pending</p>}
              </div>
            </div>
          )}
          {memberInfo?.error && <FieldError msg={memberInfo.error}/>}
        </div>

        <div>
          <label className="block text-sm font-medium text-parchment-100 mb-1.5"><BookOpen size={13} className="inline mr-1.5 mb-0.5"/>Book ID or ISBN</label>
          <input {...register('bookId')} onBlur={e => lookupBook(e.target.value)} placeholder="e.g. 101 or 978-3-16-148410-0" className={fieldCls(errors.bookId)}/>
          {errors.bookId && <FieldError msg={errors.bookId.message}/>}
          {lookingUp === 'book' && <LookupSpinner label="Looking up book…"/>}
          {bookInfo?.error && <FieldError msg={bookInfo.error}/>}
        </div>

        <div>
          <label className="block text-sm font-medium text-parchment-100 mb-1.5"><Calendar size={13} className="inline mr-1.5 mb-0.5"/>Due Date</label>
          <input type="date" {...register('dueDate')} min={format(addDays(new Date(),1),'yyyy-MM-dd')} className={fieldCls(errors.dueDate)}/>
          {errors.dueDate && <FieldError msg={errors.dueDate.message}/>}
          {dueDate && (
            <p className="text-xs text-muted-fg mt-1.5 flex items-center gap-1">
              <Info size={11}/> Due on {format(new Date(dueDate),'dd MMMM yyyy')}
            </p>
          )}
        </div>

        {memberInfo && !memberInfo.error && memberInfo.hasPendingFine && (
          <div className="flex gap-2.5 bg-crimson-500/8 border border-crimson-500/20 rounded-lg px-4 py-3">
            <AlertTriangle size={15} className="text-crimson-400 shrink-0 mt-0.5"/>
            <p className="text-sm text-crimson-300">Member has pending fine of <strong>₹{memberInfo.pendingFineAmount}</strong>. Clear before issuing.</p>
          </div>
        )}
      </div>
      <div className="px-6 pb-6">
        <button type="submit" disabled={isSubmitting || issueMutation.isLoading || memberInfo?.hasPendingFine}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-lg font-medium text-sm
            bg-gradient-to-r from-gold-500 to-gold-600 text-ink-950 hover:from-gold-400 hover:to-gold-500
            transition-all disabled:opacity-50 disabled:cursor-not-allowed">
          {isSubmitting || issueMutation.isLoading ? <><SpinnerIcon/> Processing…</> : <><BookPlus size={16}/> Issue Book</>}
        </button>
      </div>
    </form>
  );
}

function ReturnForm({ onSuccess }) {
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ resolver: zodResolver(returnSchema) });
  const txnId = watch('transactionId');

  const fetchPreview = async (id) => {
    if (!id) return; setLoading(true);
    try { const { data } = await transactionApi.previewReturn(id); setPreview(data); }
    catch { setPreview({ error: 'Transaction not found or already returned' }); }
    finally { setLoading(false); }
  };

  const returnMutation = useMutation({
    mutationFn: (d) => transactionApi.returnBook(d.transactionId),
    onSuccess: (res) => onSuccess(res.data),
  });

  return (
    <form onSubmit={handleSubmit(d => returnMutation.mutate(d))} noValidate>
      <div className="px-6 py-5 border-b border-ink-700">
        <h2 className="font-display font-semibold text-parchment-100">Process Book Return</h2>
        <p className="text-xs text-muted-fg mt-0.5">Enter transaction ID to calculate fine.</p>
      </div>
      <div className="px-6 py-5 space-y-5">
        <div>
          <label className="block text-sm font-medium text-parchment-100 mb-1.5">Transaction ID</label>
          <div className="flex gap-2">
            <input {...register('transactionId')} placeholder="e.g. 1042" className={`flex-1 ${fieldCls(errors.transactionId)}`}/>
            <button type="button" onClick={() => fetchPreview(txnId)}
              className="px-4 py-2.5 bg-ink-700 border border-ink-600 rounded-lg text-sm text-muted-fg hover:text-parchment-100 transition-colors flex items-center gap-2">
              <Search size={14}/> Preview
            </button>
          </div>
          {errors.transactionId && <FieldError msg={errors.transactionId.message}/>}
        </div>
        {loading && <LookupSpinner label="Fetching transaction…"/>}
        {preview && !preview.error && (
          <div className={`rounded-xl border overflow-hidden ${preview.fineAmount > 0 ? 'border-crimson-500/30' : 'border-sage-500/30'}`}>
            <div className={`px-5 py-3.5 border-b flex items-center gap-2 ${preview.fineAmount > 0 ? 'bg-crimson-500/8 border-crimson-500/20' : 'bg-sage-500/8 border-sage-500/20'}`}>
              {preview.fineAmount > 0
                ? <><AlertTriangle size={15} className="text-crimson-400"/><p className="text-sm font-medium text-crimson-300">Fine Applicable — ₹{preview.fineAmount}</p></>
                : <><CheckCircle2 size={15} className="text-sage-400"/><p className="text-sm font-medium text-sage-300">On-time return — No fine</p></>
              }
            </div>
            <div className="bg-ink-900/50 px-5 py-4 grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-xs text-muted-fg mb-0.5">Member</p><p className="text-parchment-100">{preview.memberName}</p></div>
              <div><p className="text-xs text-muted-fg mb-0.5">Book</p><p className="text-parchment-100 truncate">{preview.bookTitle}</p></div>
              <div><p className="text-xs text-muted-fg mb-0.5">Issue Date</p><p className="text-parchment-100">{formatDate(preview.issueDate)}</p></div>
              <div><p className="text-xs text-muted-fg mb-0.5">Due Date</p><p className={preview.fineAmount > 0 ? 'text-crimson-400 font-medium' : 'text-parchment-100'}>{formatDate(preview.dueDate)}</p></div>
              {preview.fineAmount > 0 && <>
                <div><p className="text-xs text-muted-fg mb-0.5">Days Overdue</p><p className="text-crimson-400 font-medium">{preview.overdueDays} days</p></div>
                <div><p className="text-xs text-muted-fg mb-0.5">Fine</p><p className="text-crimson-400 font-bold font-mono">₹{preview.fineAmount}</p></div>
              </>}
            </div>
          </div>
        )}
        {preview?.error && <FieldError msg={preview.error}/>}
      </div>
      <div className="px-6 pb-6">
        <button type="submit" disabled={!preview || preview.error || returnMutation.isLoading}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-lg font-medium text-sm
            bg-gradient-to-r from-sage-500 to-sage-600 text-white hover:from-sage-400 hover:to-sage-500
            transition-all disabled:opacity-50 disabled:cursor-not-allowed">
          {returnMutation.isLoading ? <><SpinnerIcon/> Processing…</> : <><Undo2 size={16}/> Confirm Return</>}
        </button>
      </div>
    </form>
  );
}

export default function IssueReturn() {
  const [activeForm, setActiveForm] = useState('issue');
  const [result,     setResult]     = useState(null);

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
      <div>
        <h1 className="font-display text-2xl font-bold text-parchment-50">Issue & Return</h1>
        <p className="text-muted-fg text-sm mt-1">Manage book checkouts and returns</p>
      </div>

      <div className="flex bg-ink-800 border border-ink-700 rounded-xl p-1 w-fit">
        {[['issue','Issue Book',BookPlus],['return','Return Book',Undo2]].map(([id,label,Icon]) => (
          <button key={id} onClick={() => { setActiveForm(id); setResult(null); }}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all
              ${activeForm===id ? 'bg-gold-500/15 text-gold-400 border border-gold-500/20' : 'text-muted-fg hover:text-parchment-100'}`}>
            <Icon size={15}/>{label}
          </button>
        ))}
      </div>

      <div className="bg-ink-800 border border-ink-700 rounded-xl overflow-hidden" key={activeForm}>
        {activeForm === 'issue' ? <IssueForm onSuccess={setResult}/> : <ReturnForm onSuccess={setResult}/>}
      </div>

      {result && (
        <div className="bg-sage-500/8 border border-sage-500/20 rounded-xl px-5 py-4 flex items-start gap-3 animate-slide-up">
          <CheckCircle2 size={18} className="text-sage-400 mt-0.5 shrink-0"/>
          <div className="flex-1">
            <p className="font-medium text-sage-300 text-sm">{activeForm === 'issue' ? 'Book issued successfully!' : 'Book returned successfully!'}</p>
            <p className="text-xs text-muted-fg mt-1">
              {activeForm === 'issue'
                ? `Transaction #${result.transactionId} · Due ${formatDate(result.dueDate)}`
                : `Transaction #${result.transactionId} · ${result.fineAmount > 0 ? `Fine ₹${result.fineAmount} due` : 'No fine'}`
              }
            </p>
          </div>
          <button onClick={() => setResult(null)} className="text-muted-fg hover:text-parchment-100 transition-colors text-xs">Dismiss</button>
        </div>
      )}
    </div>
  );
}
