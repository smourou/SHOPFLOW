export default function LoadingSpinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'w-5 h-5 border-2', md: 'w-9 h-9 border-[3px]', lg: 'w-14 h-14 border-4' };
  return (
    <div className="flex justify-center items-center p-12">
      <div className={`${sizes[size]} border-slate-200 border-t-indigo-600 rounded-full animate-spin`} />
    </div>
  );
}
