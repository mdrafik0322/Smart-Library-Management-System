import { format, differenceInDays, isAfter, parseISO } from 'date-fns';

export const formatDate = (d) => {
  if (!d) return '—';
  try { return format(typeof d === 'string' ? parseISO(d) : d, 'dd MMM yyyy'); }
  catch { return d; }
};

export const daysUntilDue = (dueDate) => {
  if (!dueDate) return 0;
  return differenceInDays(typeof dueDate === 'string' ? parseISO(dueDate) : dueDate, new Date());
};

export const isOverdue = (dueDate) => {
  if (!dueDate) return false;
  return isAfter(new Date(), typeof dueDate === 'string' ? parseISO(dueDate) : dueDate);
};

export const calcFinePreview = (dueDate, ratePerDay = 5, maxFine = 500) => {
  const days = Math.max(0, -daysUntilDue(dueDate));
  return Math.min(days * ratePerDay, maxFine);
};
