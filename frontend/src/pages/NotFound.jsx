import { Link } from 'react-router-dom';
import { BookOpen, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-ink-950 flex items-center justify-center p-6">
      <div className="text-center animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-ink-800 border border-ink-700 flex items-center justify-center mx-auto mb-6">
          <BookOpen size={28} className="text-ink-600"/>
        </div>
        <h1 className="font-display text-6xl font-bold text-ink-700 mb-4">404</h1>
        <p className="text-parchment-100 font-medium text-lg mb-2">Page not found</p>
        <p className="text-muted-fg text-sm mb-8 max-w-sm mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/dashboard"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gold-500/15 text-gold-400 border border-gold-500/20 hover:bg-gold-500/25 transition-colors text-sm font-medium">
          <ArrowLeft size={16}/> Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
