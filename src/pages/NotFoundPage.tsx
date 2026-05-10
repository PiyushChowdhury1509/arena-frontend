import { Link } from 'react-router-dom';
import { Button } from '../components/Button';

export const NotFoundPage = () => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
    <p className="text-6xl font-bold text-brand-600">404</p>
    <h1 className="mt-4 text-2xl font-semibold text-slate-900">Page not found</h1>
    <p className="mt-2 text-sm text-slate-500">
      The page you're looking for doesn't exist or was moved.
    </p>
    <Link to="/" className="mt-6">
      <Button>Go home</Button>
    </Link>
  </div>
);
