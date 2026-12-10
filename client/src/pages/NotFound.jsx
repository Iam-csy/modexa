import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';

export default function NotFound() {
  return (
    <EmptyState title="Page not found" message="The page you are looking for doesn't exist or was moved.">
      <Link to="/" className="btn btn-primary">
        Back to dashboard
      </Link>
    </EmptyState>
  );
}
