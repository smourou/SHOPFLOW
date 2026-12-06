'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { register as apiRegister } from '@/lib/auth';
import { useAuthStore } from '@/store/authStore';
import { Zap, Mail, Lock, User, Store, ArrowRight } from 'lucide-react';

const schema = z.object({
  firstName: z.string().min(1, 'Required'),
  lastName: z.string().min(1, 'Required'),
  email: z.string().email('Invalid email'),
  password: z.string()
    .min(8, 'At least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Must contain uppercase, lowercase and digit'),
  role: z.enum(['CUSTOMER', 'SELLER']),
  shopName: z.string().optional(),
}).refine((d) => d.role !== 'SELLER' || (d.shopName && d.shopName.length > 0), {
  message: 'Shop name is required for sellers',
  path: ['shopName'],
});
type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();
  const [error, setError] = useState('');

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'CUSTOMER' },
  });

  const role = watch('role');

  const onSubmit = async (data: FormData) => {
    setError('');
    try {
      const user = await apiRegister(data);
      setUser(user);
      router.push(user.role === 'SELLER' ? '/seller/dashboard' : '/catalog');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-violet-950 via-indigo-900 to-indigo-800 flex-col justify-between p-12">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          <span className="text-white font-bold text-lg">ShopFlow</span>
        </Link>
        <div>
          <h2 className="text-4xl font-bold text-white mb-4 leading-tight">
            Join thousands of<br />buyers and sellers
          </h2>
          <p className="text-indigo-300 text-lg">Create your account and start your journey today.</p>
        </div>
        <div className="text-sm text-indigo-300">© 2026 ShopFlow</div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-50 overflow-y-auto">
        <div className="w-full max-w-md py-8 animate-fade-in">
          <Link href="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            <span className="font-bold text-lg text-slate-900">ShopFlow</span>
          </Link>

          <h1 className="text-2xl font-bold text-slate-900 mb-1">Create account</h1>
          <p className="text-slate-500 text-sm mb-8">Fill in your details to get started</p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Account type */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Account type</label>
              <div className="grid grid-cols-2 gap-3">
                {([
                  { value: 'CUSTOMER', label: 'Customer', icon: User, desc: 'Shop & buy' },
                  { value: 'SELLER', label: 'Seller', icon: Store, desc: 'Sell products' },
                ] as const).map((r) => (
                  <label key={r.value} className={`flex items-center gap-3 p-3.5 border-2 rounded-xl cursor-pointer transition-all ${
                    role === r.value
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}>
                    <input {...register('role')} type="radio" value={r.value} className="sr-only" />
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      role === r.value ? 'bg-indigo-100' : 'bg-slate-100'
                    }`}>
                      <r.icon size={16} className={role === r.value ? 'text-indigo-600' : 'text-slate-500'} />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-slate-900">{r.label}</div>
                      <div className="text-xs text-slate-500">{r.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">First name</label>
                <input {...register('firstName')} className="input" placeholder="John" />
                {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Last name</label>
                <input {...register('lastName')} className="input" placeholder="Doe" />
                {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input {...register('email')} type="email" className="input pl-10" placeholder="you@example.com" />
              </div>
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input {...register('password')} type="password" className="input pl-10" placeholder="Min. 8 characters" />
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            {role === 'SELLER' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Shop name</label>
                <div className="relative">
                  <Store size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input {...register('shopName')} className="input pl-10" placeholder="My Awesome Shop" />
                </div>
                {errors.shopName && <p className="text-red-500 text-xs mt-1">{errors.shopName.message}</p>}
              </div>
            )}

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3 mt-2">
              {isSubmitting ? 'Creating account...' : (
                <>Create account <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-indigo-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
