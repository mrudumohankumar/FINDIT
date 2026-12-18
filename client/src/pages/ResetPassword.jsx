import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useForm } from 'react-hook-form';
import { Lock, ArrowLeft, CheckCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function ResetPassword() {
  const { token } = useParams();
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [completed, setCompleted] = useState(false);

  const {
    register, handleSubmit, formState: { errors },
  } = useForm({ mode: 'onChange' });

  useEffect(() => {
    if (!token) {
      toast.error('Invalid reset link');
      navigate('/login');
    }
  }, [token, navigate]);

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      await resetPassword(token, data.password);
      setCompleted(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (completed) {
    return (
      <div className="min-h-screen flex bg-background">
        <div className="flex items-center justify-center p-8">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-card w-full max-w-md p-8 md:p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mx-auto mb-4">
              <CheckCircle className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-display font-bold text-navy mb-2">Password reset</h2>
            <p className="text-muted mb-6">Your password has been reset successfully.</p>
            <Link to="/login" className="btn btn-indigo w-full py-3">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-background">
      <div className="flex items-center justify-center p-8">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-card w-full max-w-md p-8 md:p-12">
          <Link to="/login" className="flex items-center gap-2 text-muted hover:text-navy mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to sign in
          </Link>
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 mb-4">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-display font-bold text-navy mb-2">Reset password</h2>
            <p className="text-muted">Enter your new password</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label">New password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input
                  {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'At least 6 characters' } })}
                  type="password"
                  placeholder="••••••••"
                  className={`input pl-10 ${errors.password ? 'border-red-500' : ''}`}
                />
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary w-full py-3"
            >
              {isLoading ? 'Resetting...' : 'Reset password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}