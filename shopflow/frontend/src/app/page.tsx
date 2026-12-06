import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { ArrowRight, ShieldCheck, Truck, Star, Zap } from 'lucide-react';

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="animate-fade-in">

        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-900 text-white">
          {/* Background decoration */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-sm text-indigo-200 mb-8">
              <Zap size={14} className="text-yellow-400" />
              The modern B2C marketplace
            </div>

            <h1 className="text-5xl sm:text-6xl font-bold tracking-tight mb-6 leading-tight">
              Shop smarter,<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-violet-300">
                sell faster
              </span>
            </h1>

            <p className="text-lg text-indigo-200 max-w-xl mx-auto mb-10">
              Discover thousands of products from trusted sellers. Fast delivery, secure payments, and a seamless experience.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/catalog" className="inline-flex items-center justify-center gap-2 bg-white text-indigo-700 font-semibold px-7 py-3.5 rounded-xl hover:bg-indigo-50 transition-colors shadow-lg shadow-indigo-900/30">
                Browse Catalog
                <ArrowRight size={18} />
              </Link>
              <Link href="/register" className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold px-7 py-3.5 rounded-xl hover:bg-white/20 transition-colors">
                Start Selling
              </Link>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap justify-center gap-8 mt-16 text-center">
              {[
                { value: '10K+', label: 'Products' },
                { value: '500+', label: 'Sellers' },
                { value: '50K+', label: 'Customers' },
                { value: '4.9★', label: 'Rating' },
              ].map((s) => (
                <div key={s.label}>
                  <div className="text-2xl font-bold text-white">{s.value}</div>
                  <div className="text-sm text-indigo-300 mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-3">Why ShopFlow?</h2>
            <p className="text-slate-500">Everything you need for a great shopping experience</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: ShieldCheck,
                color: 'bg-emerald-50 text-emerald-600',
                title: 'Secure Payments',
                desc: 'Every transaction is protected with bank-level encryption and fraud detection.',
              },
              {
                icon: Truck,
                color: 'bg-blue-50 text-blue-600',
                title: 'Fast Delivery',
                desc: 'Free shipping on orders over €50. Express delivery available nationwide.',
              },
              {
                icon: Star,
                color: 'bg-amber-50 text-amber-600',
                title: 'Verified Reviews',
                desc: 'Only customers who purchased can leave reviews. Authentic feedback guaranteed.',
              },
            ].map((f) => (
              <div key={f.title} className="card group hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${f.color}`}>
                  <f.icon size={22} />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Categories preview */}
        <section className="bg-slate-900 py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-3">Ready to explore?</h2>
            <p className="text-slate-400 mb-8">Join thousands of happy customers today</p>
            <Link href="/catalog" className="inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold px-8 py-3.5 rounded-xl hover:bg-indigo-500 transition-colors">
              Explore Products
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
