'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { StatusBadge } from '@/components/ui/status-badge';
import { LoadingSpinner } from '@/components/ui/loading';
import { formatDate, formatCurrency } from '@/lib/utils';
import { ArrowLeft, Download } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data: invoice, isLoading } = useQuery({
    queryKey: ['invoice', id],
    queryFn: () => api.get<any>(`/invoices/${id}`),
  });

  const statusMutation = useMutation({
    mutationFn: (status: string) => api.patch(`/invoices/${id}/status`, { status }),
    onSuccess: () => {
      toast.success('Invoice status updated');
      queryClient.invalidateQueries({ queryKey: ['invoice', id] });
    },
    onError: (err: any) => toast.error(err.message),
  });

  const downloadPdf = async () => {
    try {
      const blob = await api.get<Blob>(`/invoices/${id}/pdf`);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${invoice?.invoiceNumber || 'invoice'}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      toast.error('Failed to download PDF');
    }
  };

  if (isLoading) return <LoadingSpinner />;
  if (!invoice) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Link href="/invoices" className="p-2 hover:bg-gray-100 rounded-lg">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{invoice.invoiceNumber}</h1>
              <StatusBadge status={invoice.status} />
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={downloadPdf} className="btn-secondary">
            <Download className="h-4 w-4" /> Download PDF
          </button>
          {invoice.status === 'draft' && (
            <button onClick={() => statusMutation.mutate('sent')} className="btn-primary">
              Mark as Sent
            </button>
          )}
          {invoice.status === 'sent' && (
            <button onClick={() => statusMutation.mutate('paid')} className="btn-primary">
              Mark as Paid
            </button>
          )}
          {['draft', 'sent'].includes(invoice.status) && (
            <button onClick={() => statusMutation.mutate('cancelled')} className="btn-danger">
              Cancel
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6">
          <h2 className="text-lg font-semibold mb-4">Invoice Details</h2>
          <div className="grid grid-cols-2 gap-4 text-sm mb-6">
            <div>
              <p className="text-gray-500">Issue Date</p>
              <p className="font-medium">{formatDate(invoice.issueDate)}</p>
            </div>
            <div>
              <p className="text-gray-500">Due Date</p>
              <p className="font-medium">{formatDate(invoice.dueDate)}</p>
            </div>
          </div>

          {/* Line Items */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-4 py-2 font-medium text-gray-500">Description</th>
                  <th className="text-right px-4 py-2 font-medium text-gray-500">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-gray-200">
                  <td className="px-4 py-3">
                    <p className="font-medium">{invoice.job?.title}</p>
                    <p className="text-xs text-gray-500">
                      {invoice.job?.serviceType?.name} &middot; Job {invoice.job?.jobNumber}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-right">{formatCurrency(invoice.subtotal)}</td>
                </tr>
              </tbody>
              <tfoot className="bg-gray-50">
                <tr className="border-t">
                  <td className="px-4 py-2 text-right text-gray-500">Subtotal</td>
                  <td className="px-4 py-2 text-right">{formatCurrency(invoice.subtotal)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 text-right text-gray-500">MwSt. ({invoice.taxRate}%)</td>
                  <td className="px-4 py-2 text-right">{formatCurrency(invoice.taxAmount)}</td>
                </tr>
                <tr className="border-t font-bold">
                  <td className="px-4 py-2 text-right">Total</td>
                  <td className="px-4 py-2 text-right">{formatCurrency(invoice.totalAmount)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Customer</h3>
            <Link href={`/customers/${invoice.customer?.id}`} className="hover:underline">
              <p className="font-medium">{invoice.customer?.contactName}</p>
              {invoice.customer?.companyName && (
                <p className="text-sm text-gray-500">{invoice.customer.companyName}</p>
              )}
            </Link>
            <div className="text-sm text-gray-500 mt-2">
              <p>{invoice.customer?.street}</p>
              <p>{invoice.customer?.postalCode} {invoice.customer?.city}</p>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Related Job</h3>
            <Link href={`/jobs/${invoice.job?.id}`} className="hover:underline text-sm font-medium text-primary-600">
              {invoice.job?.jobNumber} — {invoice.job?.title}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
