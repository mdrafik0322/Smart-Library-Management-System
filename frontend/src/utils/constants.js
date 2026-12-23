export const ROLES = { ADMIN: 'ADMIN', LIBRARIAN: 'LIBRARIAN', MEMBER: 'MEMBER' };
export const ROLE_REDIRECTS = { ADMIN: '/admin', LIBRARIAN: '/issue-return', MEMBER: '/dashboard' };
export const FINE_PER_DAY = 5;
export const MAX_FINE = 500;
export const MAX_ISSUE_LIMIT = 5;
export const LOAN_PERIOD_DAYS = 14;
export const CATEGORIES = [
  'All','Computer Science','Mathematics','Physics',
  'Literature','History','Economics','Biology','Chemistry','Law',
];
export const TRANSACTION_STATUSES = ['ALL','ISSUED','RETURNED','OVERDUE','LOST'];
