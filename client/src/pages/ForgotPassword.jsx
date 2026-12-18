import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useForm } from 'react-hook-form';
import { Mail, ArrowLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function ForgotPassword() {
  const { forgotPassword } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register, handleSubmit, formState: { errors },
  } = useForm({ mode: 'onChange' });

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      await forgotPassword(data.email);
      toast.success('Reset instructions sent to your email');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset email');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-background">
      <div className="flex items-center justify-center p-8">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-card w-full max-w-md p-8 md:p-12">
          <Link to="/login" className="flex items-center gap-2 text-muted hover:text-navy mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to sign in
          </Link>
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 mb-4">
              <Mail className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-display font-bold text-navy mb-2">Forgot password</h2>
            <p className="text-muted">Enter your email to reset your password</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input
                  {...register('email', { required: 'Email is required' })}
                  type="email"
                  placeholder="you@example.com"
                  className={`input pl-10 ${errors.email ? 'border-red-500' : ''}`}
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary w-full py-3"
            >
              {isLoading ? 'Sending...' : 'Send reset instructions'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}