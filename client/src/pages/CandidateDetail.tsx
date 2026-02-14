import { useState } from "react";
import { useParams } from "wouter";
import { Layout } from "@/components/Layout";
import { useCandidate, useAnalyzeCandidate } from "@/hooks/use-candidates";
import { useRoleBlueprints } from "@/hooks/use-role-blueprints";
import { useAiEvidence } from "@/hooks/use-ai-evidence";
import { useCandidateEvaluations, useCreateEvaluation, useGenerateReport } from "@/hooks/use-evaluations";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { 
  Loader2, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  BrainCircuit,
  MessageSquare,
  ArrowRight
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CandidateDetail() {
  const { id } = useParams();
  const candidateId = parseInt(id || "0");
  const { data: candidate, isLoading: isLoadingCandidate } = useCandidate(candidateId);
  
  if (isLoadingCandidate) return <Layout><div className="flex items-center justify-center h-screen"><Loader2 className="animate-spin" /></div></Layout>;
  if (!candidate) return <Layout><div>Not Found</div></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16 border-2 border-white shadow-md">
              <AvatarFallback className="bg-gradient-to-br from-primary to-blue-600 text-white text-xl">
                {candidate.firstName[0]}{candidate.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold font-display text-slate-900">{candidate.firstName} {candidate.lastName}</h1>
              <p className="text-slate-500">{candidate.email}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <AnalysisActions candidateId={candidateId} />
          </div>
        </div>

        {/* Content Tabs */}
        <Tabs defaultValue="evidence" className="w-full">
          <TabsList className="bg-white border border-slate-200 p-1 rounded-xl shadow-sm mb-6">
            <TabsTrigger value="profile" className="rounded-lg data-[state=active]:bg-primary/10 data-[state=active]:text-primary">Profile</TabsTrigger>
            <TabsTrigger value="evidence" className="rounded-lg data-[state=active]:bg-primary/10 data-[state=active]:text-primary">AI Evidence</TabsTrigger>
            <TabsTrigger value="evaluation" className="rounded-lg data-[state=active]:bg-primary/10 data-[state=active]:text-primary">Expert Evaluation</TabsTrigger>
            <TabsTrigger value="report" className="rounded-lg data-[state=active]:bg-primary/10 data-[state=active]:text-primary">Final Report</TabsTrigger>
          </TabsList>
          
          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Resume Content</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-50 p-6 rounded-xl font-mono text-sm whitespace-pre-wrap text-slate-700">
                  {candidate.resumeText}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="evidence">
            <EvidenceView candidateId={candidateId} />
          </TabsContent>

          <TabsContent value="evaluation">
            <EvaluationView candidateId={candidateId} />
          </TabsContent>

          <TabsContent value="report">
             <ReportView candidateId={candidateId} />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}

function AnalysisActions({ candidateId }: { candidateId: number }) {
  const { data: blueprints } = useRoleBlueprints();
  const { mutate: analyze, isPending } = useAnalyzeCandidate();
  const [selectedBlueprint, setSelectedBlueprint] = useState<string>("");

  return (
    <div className="flex items-center gap-2">
      <Select value={selectedBlueprint} onValueChange={setSelectedBlueprint}>
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Select Role Blueprint" />
        </SelectTrigger>
        <SelectContent>
          {blueprints?.map(b => (
            <SelectItem key={b.id} value={b.id.toString()}>{b.roleName}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button 
        disabled={!selectedBlueprint || isPending}
        onClick={() => analyze({ candidateId, roleBlueprintId: parseInt(selectedBlueprint) })}
        className="shadow-lg shadow-primary/20"
      >
        {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
        Analyze Candidate
      </Button>
    </div>
  );
}

function EvidenceView({ candidateId }: { candidateId: number }) {
  const { data: evidence, isLoading } = useAiEvidence(candidateId);

  if (isLoading) return <div className="p-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></div>;
  
  if (!evidence || evidence.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-12 flex flex-col items-center text-center">
          <BrainCircuit className="w-12 h-12 text-slate-300 mb-4" />
          <h3 className="text-lg font-medium text-slate-900">No Evidence Extracted Yet</h3>
          <p className="text-slate-500 max-w-sm mt-2">Select a Role Blueprint and run the analysis to extract signals from the candidate's profile.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {evidence.map((item) => (
        <Card key={item.id} className="border-slate-200 hover:border-primary/30 transition-colors">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <CardTitle className="text-base font-semibold text-slate-900">{item.signalName}</CardTitle>
              <Badge variant={
                item.confidence === 'High' ? 'default' : 
                item.confidence === 'Medium' ? 'secondary' : 'destructive'
              }>
                {item.confidence} Confidence
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {item.missingFlag ? (
              <div className="flex items-center gap-2 text-amber-600 bg-amber-50 p-3 rounded-lg text-sm">
                <AlertTriangle className="w-4 h-4" />
                <span>Evidence missing in profile</span>
              </div>
            ) : (
              <ul className="space-y-2">
                {item.extractedEvidence?.map((snippet, i) => (
                  <li key={i} className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 flex gap-3">
                    <FileText className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>"{snippet}"</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function EvaluationView({ candidateId }: { candidateId: number }) {
  const { data: evidence } = useAiEvidence(candidateId);
  const { user } = useAuth();
  const { mutate, isPending } = useCreateEvaluation();
  const [scores, setScores] = useState<Record<string, number>>({});
  const [justifications, setJustifications] = useState<Record<string, string>>({});
  const [confidenceLevels, setConfidenceLevels] = useState<Record<string, "High"|"Medium"|"Low">>({});

  if (!evidence || evidence.length === 0) return <div>Run analysis first before evaluating.</div>;

  const handleSubmit = () => {
    if (!user) return;
    mutate({
      candidateId,
      expertId: user.id,
      signalScores: scores,
      justifications,
      confidenceLevels,
    });
  };

  return (
    <div className="space-y-8">
      <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex gap-3 text-blue-800">
        <Sparkles className="w-5 h-5 shrink-0" />
        <p className="text-sm">
          Review the AI-extracted evidence on the left and provide your expert assessment on the right. 
          Your human judgment is the final decision maker.
        </p>
      </div>

      <div className="space-y-8">
        {evidence.map((item) => (
          <div key={item.id} className="grid lg:grid-cols-2 gap-6 p-6 bg-white border border-slate-200 rounded-2xl shadow-sm">
            {/* Left: AI Evidence */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <BrainCircuit className="w-4 h-4 text-primary" />
                <h4 className="font-semibold text-slate-900">{item.signalName} Evidence</h4>
              </div>
              {item.missingFlag ? (
                <p className="text-sm text-amber-600 italic">No evidence found by AI.</p>
              ) : (
                 <ul className="space-y-2">
                  {item.extractedEvidence?.map((snippet, i) => (
                    <li key={i} className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                      "{snippet}"
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Right: Expert Input */}
            <div className="space-y-4 border-l pl-6 border-slate-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-slate-400" />
                  <h4 className="font-semibold text-slate-900">Your Evaluation</h4>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">Score: {scores[item.signalName] || 0}/5</span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">Score</label>
                  <Slider 
                    min={1} max={5} step={1} 
                    value={[scores[item.signalName] || 3]}
                    onValueChange={(val) => setScores(prev => ({...prev, [item.signalName]: val[0]}))}
                    className="py-2"
                  />
                  <div className="flex justify-between text-xs text-slate-400 px-1">
                    <span>Poor</span>
                    <span>Excellent</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">Justification</label>
                  <Textarea 
                    placeholder="Why this score?"
                    className="resize-none h-20 text-sm"
                    value={justifications[item.signalName] || ""}
                    onChange={(e) => setJustifications(prev => ({...prev, [item.signalName]: e.target.value}))}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="sticky bottom-4 bg-white/90 backdrop-blur border border-slate-200 p-4 rounded-xl shadow-xl flex justify-end">
        <Button size="lg" onClick={handleSubmit} disabled={isPending} className="shadow-lg shadow-primary/20">
          {isPending ? "Submitting..." : "Submit Evaluation"}
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}

function ReportView({ candidateId }: { candidateId: number }) {
  const { data: evaluations } = useCandidateEvaluations(candidateId);
  const { mutate: generate, data: report, isPending } = useGenerateReport(candidateId);

  if (!evaluations || evaluations.length === 0) {
    return <div className="p-8 text-center text-slate-500">Submit an evaluation to generate a report.</div>;
  }

  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center p-12">
        <Button onClick={() => generate()} disabled={isPending} size="lg">
          {isPending ? <Loader2 className="animate-spin mr-2" /> : <FileText className="mr-2" />}
          Generate Final Report
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <Card className="border-t-4 border-t-primary shadow-lg">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-3xl font-display text-slate-900">Candidate Evaluation Report</CardTitle>
          <CardDescription>Generated based on expert analysis and AI evidence</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8 pt-6">
          
          <div className="flex justify-center">
            <div className="text-center p-6 bg-slate-50 rounded-2xl border border-slate-100">
              <div className="text-sm text-slate-500 uppercase tracking-wide font-semibold mb-1">Overall Score</div>
              <div className="text-5xl font-bold text-primary">{report.overall_score}/5</div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="font-semibold text-green-700 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" /> Key Strengths
              </h3>
              <ul className="space-y-2">
                {report.strengths.map((s: string, i: number) => (
                  <li key={i} className="text-sm text-slate-700 bg-green-50 p-3 rounded-lg border border-green-100">{s}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-3">
              <h3 className="font-semibold text-amber-700 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" /> Potential Risks
              </h3>
              <ul className="space-y-2">
                {report.risks.map((r: string, i: number) => (
                  <li key={i} className="text-sm text-slate-700 bg-amber-50 p-3 rounded-lg border border-amber-100">{r}</li>
                ))}
              </ul>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="font-semibold text-slate-900 mb-3">Executive Summary</h3>
            <p className="text-slate-600 leading-relaxed bg-slate-50 p-6 rounded-xl border border-slate-100">
              {report.summary}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
