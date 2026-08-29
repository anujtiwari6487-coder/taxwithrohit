import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { User, Briefcase } from "lucide-react";
import { useEffect } from "react";

export default function RoleSelection() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const signup = trpc.user.signup.useMutation({
    onSuccess: () => {
      toast.success("Account created successfully!");
      setLocation("/dashboard");
    },
  });

  useEffect(() => {
    if (!loading) {
      if (!user) setLocation("/");
      else if (user.role !== "user") setLocation("/dashboard");
    }
  }, [user, loading, setLocation]);

  if (loading || !user || user.role !== "user") {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-slate-900">Choose your account type</h1>
          <p className="mt-2 text-slate-500">Welcome to TaxwithRohit! How will you be using our platform?</p>
        </div>

        <div className="grid gap-4">
          <button
            className="group relative flex items-center gap-4 p-4 border-2 border-slate-100 rounded-xl hover:border-teal-500 hover:bg-teal-50 transition-all text-left"
            onClick={() => signup.mutate({ role: "customer" })}
            disabled={signup.isPending}
          >
            <div className="p-3 bg-teal-100 text-teal-600 rounded-lg group-hover:bg-teal-600 group-hover:text-white transition-colors">
              <User size={24} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">I am a Customer</h3>
              <p className="text-sm text-slate-500">I want to manage my taxes and upload documents.</p>
            </div>
          </button>

          <button
            className="group relative flex items-center gap-4 p-4 border-2 border-slate-100 rounded-xl hover:border-[#152d46] hover:bg-slate-50 transition-all text-left"
            onClick={() => signup.mutate({ role: "ca" })}
            disabled={signup.isPending}
          >
            <div className="p-3 bg-slate-100 text-slate-600 rounded-lg group-hover:bg-[#152d46] group-hover:text-white transition-colors">
              <Briefcase size={24} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">I am a CA</h3>
              <p className="text-sm text-slate-500">I am a professional managing client tax filings.</p>
            </div>
          </button>
        </div>

        <p className="text-center text-xs text-slate-400">
          By continuing, you agree to our terms of service and privacy policy.
        </p>
      </div>
    </div>
  );
}
