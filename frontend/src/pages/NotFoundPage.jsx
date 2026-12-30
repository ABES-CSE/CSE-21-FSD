import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="fullscreen-loader" style={{ padding: 24, textAlign: 'center' }}>
      <div className="empty-state-icon" style={{ width: 64, height: 64 }}>
        <Compass size={30} />
      </div>
      <h1 style={{ fontSize: '2.2rem', marginTop: 6 }}>404 — Page Not Found</h1>
      <p className="text-muted" style={{ maxWidth: 420 }}>
        The page you are looking for doesn&apos;t exist or may have been moved.
      </p>
      <Link to="/" className="btn btn-primary" style={{ marginTop: 10 }}>
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>
    </div>
  );
}
