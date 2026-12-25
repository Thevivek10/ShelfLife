import { Link } from 'react-router';
import { EmptyState } from '../components/Feedback';

export default function NotFoundPage() {
  return (
    <main className="page">
      <EmptyState title="Page not found">
        <Link to="/">Go to the dashboard</Link>
      </EmptyState>
    </main>
  );
}
