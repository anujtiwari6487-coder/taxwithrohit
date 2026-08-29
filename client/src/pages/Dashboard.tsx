import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const updateRole = trpc.user.updateRole.useMutation({
    onSuccess: () => {
      toast.success("Role updated! Please refresh to see changes.");
      window.location.reload();
    },
  });

  if (loading) return <DashboardLayout><div>Loading...</div></DashboardLayout>;
  if (!user) {
    setLocation("/");
    return null;
  }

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
              <Button className="w-full bg-teal-600 hover:bg-teal-700" onClick={() => toast.info("Document upload coming soon")}>Upload Documents</Button>
            </div>
          )}

          {user.role === "ca" && (
            <div className="p-6 bg-[#152d46] text-white rounded-2xl shadow-sm space-y-4">
              <h2 className="text-xl font-bold">CA Workspace</h2>
              <p className="text-cyan-100 text-sm">Review client documents and manage tax submissions.</p>
              <Button className="w-full bg-white text-[#152d46] hover:bg-cyan-50" onClick={() => toast.info("Client list coming soon")}>View Clients</Button>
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

        <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
          <h3 className="font-bold">Test Role Switching</h3>
          <p className="text-sm text-slate-500">During testing, you can manually switch your role to see different views:</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => updateRole.mutate({ role: "customer" })} disabled={updateRole.isPending}>Set as Customer</Button>
            <Button variant="outline" size="sm" onClick={() => updateRole.mutate({ role: "ca" })} disabled={updateRole.isPending}>Set as CA</Button>
            <Button variant="outline" size="sm" onClick={() => updateRole.mutate({ role: "admin" })} disabled={updateRole.isPending}>Set as Admin</Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
