import { useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/Layout";
import { useCandidates } from "@/hooks/use-candidates";
import { useRoleBlueprints } from "@/hooks/use-role-blueprints";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Users, CheckCircle, Clock } from "lucide-react";
import { useAuth as useAuthHook } from "@/hooks/use-auth";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: candidates } = useCandidates();
  const { data: blueprints } = useRoleBlueprints();

  const stats = [
    {
      title: "Active Blueprints",
      value: blueprints?.length || 0,
      icon: FileText,
      color: "text-blue-500",
      bg: "bg-blue-500/10"
    },
    {
      title: "Total Candidates",
      value: candidates?.length || 0,
      icon: Users,
      color: "text-purple-500",
      bg: "bg-purple-500/10"
    },
    {
      title: "Evaluations Completed",
      value: 12, // Mocked for now
      icon: CheckCircle,
      color: "text-green-500",
      bg: "bg-green-500/10"
    },
    {
      title: "Avg. Time to Hire",
      value: "4.2 Days",
      icon: Clock,
      color: "text-orange-500",
      bg: "bg-orange-500/10"
    }
  ];

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 font-display">
            Welcome back, {user?.firstName}
          </h1>
          <p className="text-slate-500 mt-2">Here's what's happening in your hiring pipeline today.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <Card key={i} className="border-slate-100 shadow-sm hover:shadow-md transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-500">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bg}`}>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <Card className="border-slate-100 shadow-sm">
            <CardHeader>
              <CardTitle>Recent Candidates</CardTitle>
            </CardHeader>
            <CardContent>
              {candidates?.length ? (
                <div className="space-y-4">
                  {candidates.slice(0, 5).map((c) => (
                    <div key={c.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-50">
                      <div>
                        <p className="font-medium text-slate-900">{c.firstName} {c.lastName}</p>
                        <p className="text-sm text-slate-500">{c.email}</p>
                      </div>
                      <div className="px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-600">
                        {c.alignmentScore ? `${c.alignmentScore}% Match` : "Pending Analysis"}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500">No candidates yet.</div>
              )}
            </CardContent>
          </Card>

          <Card className="border-slate-100 shadow-sm">
            <CardHeader>
              <CardTitle>Active Blueprints</CardTitle>
            </CardHeader>
            <CardContent>
              {blueprints?.length ? (
                <div className="space-y-4">
                  {blueprints.slice(0, 5).map((b) => (
                    <div key={b.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-50">
                      <div>
                        <p className="font-medium text-slate-900">{b.roleName}</p>
                        <p className="text-sm text-slate-500 line-clamp-1">{b.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500">No blueprints yet.</div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
