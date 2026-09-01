import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Mail, Phone, RefreshCw, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

function formatDate(value: Date | string) {
  return new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export default function LeadsAdmin() {
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();
  const leadsQuery = trpc.leads.list.useQuery();
  const caListQuery = trpc.leads.caList.useQuery();
  
  const updateStatus = trpc.leads.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Status updated");
      utils.leads.list.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const assignLead = trpc.leads.assign.useMutation({
    onSuccess: () => {
      toast.success("Lead assigned");
      utils.leads.list.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  return <DashboardLayout>
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <button className="mb-4 inline-flex items-center gap-2 text-sm text-slate-500 transition-colors hover:text-teal-700" onClick={() => setLocation("/")}><ArrowLeft size={16} /> Back to website</button>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700">TaxwithRohit workspace</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Contact enquiries</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">Every submission from the hero and final contact forms is mapped into the same leads table for follow-up.</p>
        </div>
        <button className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-teal-300 hover:text-teal-700 disabled:opacity-50" onClick={() => leadsQuery.refetch()} disabled={leadsQuery.isFetching}><RefreshCw size={15} className={leadsQuery.isFetching ? "animate-spin" : ""} /> Refresh</button>
      </div>
      
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-[#152d46] p-5 text-white shadow-sm"><p className="text-xs uppercase tracking-widest text-cyan-200">Total enquiries</p><p className="mt-2 text-3xl font-extrabold">{leadsQuery.data?.length ?? 0}</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs uppercase tracking-widest text-slate-400">New</p><p className="mt-2 text-3xl font-extrabold text-slate-900">{leadsQuery.data?.filter((lead) => lead.status === "new").length ?? 0}</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs uppercase tracking-widest text-slate-400">Latest channel</p><p className="mt-2 text-lg font-bold text-slate-900">Website forms</p></div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {leadsQuery.isLoading ? <div className="p-10 text-center text-sm text-slate-500">Loading enquiries…</div> : leadsQuery.isError ? <div className="p-10 text-center text-sm text-red-600">Unable to load enquiries. Please refresh and try again.</div> : leadsQuery.data?.length === 0 ? <div className="p-10 text-center text-sm text-slate-500">No enquiries yet. New website submissions will appear here.</div> : <div className="divide-y divide-slate-100">{leadsQuery.data?.map((lead) => <article className="grid gap-4 p-5 lg:grid-cols-[1.1fr_1fr_1.6fr_auto] lg:items-start" key={lead.id}>
          <div>
            <p className="font-bold text-slate-900">{lead.name}</p>
            <p className="mt-1 text-xs text-slate-400">Received {formatDate(lead.createdAt)}</p>
          </div>
          <div className="space-y-2 text-sm text-slate-600">
            <a className="flex items-center gap-2 hover:text-teal-700" href={`tel:${lead.phone}`}><Phone size={14} className="text-teal-600" />{lead.phone}</a>
            {lead.email && <a className="flex items-center gap-2 break-all hover:text-teal-700" href={`mailto:${lead.email}`}><Mail size={14} className="text-teal-600" />{lead.email}</a>}
          </div>
          <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">{lead.message}</p>
          <div className="flex flex-col gap-2">
            <span className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-bold capitalize ${
              lead.status === 'new' ? 'bg-amber-50 text-amber-700' : 
              lead.status === 'contacted' ? 'bg-blue-50 text-blue-700' : 
              'bg-emerald-50 text-emerald-700'
            }`}>
              {lead.status}
            </span>
            <div className="flex gap-1 mt-1">
              {lead.status !== 'contacted' && lead.status !== 'resolved' && (
                <button title="Mark as Contacted" onClick={() => updateStatus.mutate({ id: lead.id, status: 'contacted' })} className="p-1 text-slate-400 hover:text-blue-600 transition-colors"><Clock size={16} /></button>
              )}
              {lead.status !== 'resolved' && (
                <button title="Mark as Resolved" onClick={() => updateStatus.mutate({ id: lead.id, status: 'resolved' })} className="p-1 text-slate-400 hover:text-emerald-600 transition-colors"><CheckCircle size={16} /></button>
              )}
              {lead.status !== 'new' && (
                <button title="Reset to New" onClick={() => updateStatus.mutate({ id: lead.id, status: 'new' })} className="p-1 text-slate-400 hover:text-amber-600 transition-colors"><AlertCircle size={16} /></button>
              )}
            </div>
            <div className="mt-2">
              <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Assign CA</label>
              <select 
                className="text-xs border rounded p-1 w-full bg-slate-50"
                value={lead.assignedTo || ""}
                onChange={(e) => {
                  const caId = e.target.value ? Number(e.target.value) : null;
                  assignLead.mutate({ leadId: lead.id, caId });
                }}
                disabled={assignLead.isPending}
              >
                <option value="">Unassigned</option>
                {caListQuery.data?.map(ca => (
                  <option key={ca.id} value={ca.id}>{ca.name || ca.email || `CA #${ca.id}`}</option>
                ))}
              </select>
            </div>
          </div>
        </article>)}</div>}
      </div>
    </div>
  </DashboardLayout>;
}
