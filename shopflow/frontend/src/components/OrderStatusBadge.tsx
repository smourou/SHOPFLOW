import { OrderStatus } from '@/types';
import { Clock, CreditCard, Settings, Truck, CheckCircle, XCircle, RotateCcw } from 'lucide-react';

const statusConfig: Record<OrderStatus, { label: string; className: string; icon: React.ElementType }> = {
  PENDING:    { label: 'Pending',    className: 'bg-amber-50 text-amber-700 border border-amber-200',   icon: Clock },
  PAID:       { label: 'Paid',       className: 'bg-blue-50 text-blue-700 border border-blue-200',      icon: CreditCard },
  PROCESSING: { label: 'Processing', className: 'bg-violet-50 text-violet-700 border border-violet-200', icon: Settings },
  SHIPPED:    { label: 'Shipped',    className: 'bg-indigo-50 text-indigo-700 border border-indigo-200', icon: Truck },
  DELIVERED:  { label: 'Delivered',  className: 'bg-emerald-50 text-emerald-700 border border-emerald-200', icon: CheckCircle },
  CANCELLED:  { label: 'Cancelled',  className: 'bg-red-50 text-red-700 border border-red-200',         icon: XCircle },
  REFUNDED:   { label: 'Refunded',   className: 'bg-slate-100 text-slate-600 border border-slate-200',  icon: RotateCcw },
};

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const config = statusConfig[status] || { label: status, className: 'bg-slate-100 text-slate-600', icon: Clock };
  const Icon = config.icon;
  return (
    <span className={`badge ${config.className} gap-1`}>
      <Icon size={11} />
      {config.label}
    </span>
  );
}
