import { Outlet, Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';

export const AuthLayout = () => {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-gradient-to-br from-brand-700 via-brand-600 to-indigo-500 p-12 text-white lg:flex">
        <Link to="/" className="flex items-center gap-2 text-lg font-semibold">
          <BrandLogo variant="inverted" className="size-9" />
          Arena
        </Link>
        <div>
          <h2 className="mb-4 text-4xl font-semibold leading-tight">
            Ship great work,
            <br />
            together.
          </h2>
          <p className="max-w-md text-white/80">
            A focused workspace for teams to plan projects, assign tasks,
            track progress, and stay in sync.
          </p>
          <ul className="mt-8 space-y-3 text-white/90">
            <li className="flex items-center gap-3">
              <span className="size-1.5 rounded-full bg-white" />
              Project & team management
            </li>
            <li className="flex items-center gap-3">
              <span className="size-1.5 rounded-full bg-white" />
              Task assignments with priorities
            </li>
            <li className="flex items-center gap-3">
              <span className="size-1.5 rounded-full bg-white" />
              Real-time activity & notifications
            </li>
          </ul>
        </div>
        <p className="text-sm text-white/70">© Arena · All rights reserved</p>
      </div>

      <div className="flex flex-col items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <Link
            to="/"
            className="mb-8 flex items-center gap-2 text-lg font-semibold text-slate-900 lg:hidden"
          >
            <BrandLogo className="size-7" />
            Arena
          </Link>
          <Outlet />
        </div>
      </div>
    </div>
  );
};
