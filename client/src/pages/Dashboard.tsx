import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useLocation } from "wouter";
import React, { useEffect, useRef } from "react";
import { Mail, Phone, Clock, CheckCircle, AlertCircle, FileText, Upload, ExternalLink, Loader2 } from "lucide-react";

function formatDate(value: Date | string) {
  return new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export default function Dashboard() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const myLeadsQuery = trpc.leads.myLeads.useQuery(undefined, {
    enabled: user?.role === "ca",
  });

  const myDocsQuery = trpc.docs.list.useQuery();

  const updateLeadStatus = trpc.leads.caUpdateStatus.useMutation({
    onSuccess: () => {
      toast.success("Status updated");
      myLeadsQuery.refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const updateDocStatus = trpc.docs.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Document status updated");
      myDocsQuery.refetch();
    },
  });

  const uploadDoc = trpc.docs.upload.useMutation({
    onSuccess: () => {
      toast.success("Document uploaded and tracked");
      myDocsQuery.refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  useEffect(() => {
    if (!loading) {
      if (!user) setLocation("/");
      else if (user.role === "user") setLocation("/signup");
    }
  }, [user, loading, setLocation]);

  if (loading || !user || user.role === "user") {
    return <DashboardLayout><div>Loading...</div></DashboardLayout>;
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File too large (max 5MB)");
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(",")[1];
      uploadDoc.mutate({
        name: file.name,
        base64,
        contentType: file.type || "application/octet-stream",
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <DashboardLayout>
      <div className="p-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Welcome, {user.name}</h1>
          <p className="text-slate-500">You are logged in as a <span className="font-bold text-teal-700 uppercase">{user.role}</span></p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {user.role === "customer" && (
            <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4">
              <h2 className="text-xl font-bold">Customer Portal</h2>
              <p className="text-slate-600 text-sm">Upload your tax documents and track your GST filings here.</p>
              <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
              <Button 
                className="w-full bg-teal-600 hover:bg-teal-700" 
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadDoc.isPending}
              >
                {uploadDoc.isPending ? <Loader2 size={16} className="animate-spin mr-2"/> : <Upload size={16} className="mr-2"/>}
                {uploadDoc.isPending ? "Uploading..." : "Upload Document"}
              </Button>
            </div>
          )}

          {user.role === "ca" && (
            <div className="p-6 bg-[#152d46] text-white rounded-2xl shadow-sm space-y-4">
              <h2 className="text-xl font-bold">CA Workspace</h2>
              <p className="text-cyan-100 text-sm">Review client documents and manage tax submissions.</p>
              <div className="text-2xl font-bold">{myLeadsQuery.data?.length ?? 0} Assigned Enquiries</div>
            </div>
          )}

          {user.role === "admin" && (
            <div className="p-6 bg-slate-900 text-white rounded-2xl shadow-sm space-y-4">
              <h2 className="text-xl font-bold">Admin Panel</h2>
              <p className="text-slate-400 text-sm">System configuration and user management.</p>
              <Button className="w-full bg-teal-500 hover:bg-teal-600" onClick={() => setLocation("/admin/leads")}>Manage Leads</Button>
            </div>
          )}
        </div>

        {user.role === "customer" && (
          <div className="space-y-4">
            <h3 className="font-bold text-slate-900 text-xl">Your Documents</h3>
            <div className="grid gap-4">
              {myDocsQuery.isLoading ? <div>Loading documents...</div> : 
               myDocsQuery.data?.length === 0 ? <div className="p-8 border-2 border-dashed border-slate-200 rounded-2xl text-center text-slate-400 text-sm">No documents uploaded yet. Click "Upload Document" to start.</div> :
               myDocsQuery.data?.map(doc => (
                <div key={doc.id} className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-slate-100 text-slate-600 rounded-lg"><FileText size={20}/></div>
                    <div>
                      <p className="font-bold text-slate-900">{doc.name}</p>
                      <p className="text-xs text-slate-500">Uploaded {formatDate(doc.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-full ${
                      doc.status === 'pending' ? 'bg-amber-100 text-amber-700' : 
                      doc.status === 'reviewed' ? 'bg-blue-100 text-blue-700' : 
                      doc.status === 'accepted' ? 'bg-emerald-100 text-emerald-700' :
                      'bg-red-100 text-red-700'
                    }`}>{doc.status}</span>
                    <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-teal-600"><ExternalLink size={16}/></a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {user.role === "ca" && (
          <div className="space-y-8">
            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 text-xl">Client Documents</h3>
              <div className="grid gap-4">
                {myDocsQuery.isLoading ? <div>Loading...</div> : 
                 myDocsQuery.data?.length === 0 ? <div className="text-sm text-slate-400">No client documents to review.</div> :
                 myDocsQuery.data?.map(doc => (
                  <div key={doc.id} className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-slate-100 text-slate-600 rounded-lg"><FileText size={20}/></div>
                      <div>
                        <p className="font-bold text-slate-900">{doc.name}</p>
                        <p className="text-xs text-slate-500">Client ID: {doc.userId} | {formatDate(doc.createdAt)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select 
                        className="text-xs border rounded p-1" 
                        value={doc.status} 
                        onChange={(e) => updateDocStatus.mutate({ id: doc.id, status: e.target.value as any })}
                      >
                        <option value="pending">Pending</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="accepted">Accepted</option>
                        <option value="rejected">Rejected</option>
                      </select>
                      <a href={doc.url} target="_blank" rel="noopener noreferrer" className="p-2 text-slate-400 hover:text-teal-600"><ExternalLink size={16}/></a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 text-xl">Your Assigned Enquiries</h3>
              <div className="grid gap-4">
                {myLeadsQuery.isLoading ? <div>Loading enquiries...</div> : 
                 myLeadsQuery.data?.length === 0 ? <div className="p-8 border-2 border-dashed border-slate-200 rounded-2xl text-center text-slate-400">No enquiries assigned to you yet.</div> :
                 myLeadsQuery.data?.map(lead => (
                  <div key={lead.id} className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm grid gap-4 sm:grid-cols-[1fr_auto]">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{lead.name}</span>
                        <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full ${
                          lead.status === 'new' ? 'bg-amber-100 text-amber-700' : 
                          lead.status === 'contacted' ? 'bg-blue-100 text-blue-700' : 
                          'bg-emerald-100 text-emerald-700'
                        }`}>{lead.status}</span>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                        <a href={`tel:${lead.phone}`} className="flex items-center gap-1 hover:text-teal-600"><Phone size={14}/> {lead.phone}</a>
                        {lead.email && <a href={`mailto:${lead.email}`} className="flex items-center gap-1 hover:text-teal-600"><Mail size={14}/> {lead.email}</a>}
                        <span className="flex items-center gap-1"><Clock size={14}/> {formatDate(lead.createdAt)}</span>
                      </div>
                      <p className="text-sm text-slate-600 line-clamp-2">{lead.message}</p>
                    </div>
                    <div className="flex sm:flex-col gap-2 justify-end">
                      {lead.status !== 'contacted' && lead.status !== 'resolved' && (
                        <Button size="sm" variant="outline" className="text-blue-600 border-blue-200 hover:bg-blue-50" onClick={() => updateLeadStatus.mutate({ id: lead.id, status: 'contacted' })}>Mark Contacted</Button>
                      )}
                      {lead.status !== 'resolved' && (
                        <Button size="sm" variant="outline" className="text-emerald-600 border-emerald-200 hover:bg-emerald-50" onClick={() => updateLeadStatus.mutate({ id: lead.id, status: 'resolved' })}>Mark Resolved</Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
