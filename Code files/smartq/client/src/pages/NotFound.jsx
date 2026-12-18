import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleHomePath } from '../services/api';
import Button from '../components/Button';

const NotFound = () => {
  const { user } = useAuth();
  const home = user ? getRoleHomePath(user.role) : '/';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4 text-center">
      <div className="p-4 bg-white rounded-2xl text-teal-600 mb-5 border border-slate-200 shadow-sm">
        <AlertCircle size={40} />
      </div>
      <h1 className="text-3xl font-extrabold text-navy-900 tracking-tight mb-2">
        Page Not Found
      </h1>
      <p className="text-slate-500 text-sm max-w-sm mb-7 leading-relaxed">
        The requested SmartQ page does not exist or has been moved.
      </p>
      <Link to={home}>
        <Button>Return to Workspace</Button>
      </Link>
    </div>
  );
};

export default NotFound;
