import { useState } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/Layout";
import { useCandidates, useCreateCandidate } from "@/hooks/use-candidates";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { Plus, Search, Eye, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCandidateSchema } from "@shared/schema";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { X } from "lucide-react";

export default function CandidatesPage() {
  const { data: candidates, isLoading } = useCandidates();
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const filteredCandidates = candidates?.filter(c => 
    `${c.firstName} ${c.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 font-display">Candidates</h1>
            <p className="text-slate-500 mt-1">Manage and evaluate your applicant pool.</p>
          </div>
          <CreateCandidateDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
        </div>

        <div className="flex items-center gap-4 bg-white p-2 rounded-xl border border-slate-200 shadow-sm max-w-md">
          <Search className="w-5 h-5 text-slate-400 ml-2" />
          <Input 
            placeholder="Search candidates..." 
            className="border-none shadow-none focus-visible:ring-0"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Applied Date</TableHead>
                <TableHead>Alignment Score</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-slate-500">Loading...</TableCell>
                </TableRow>
              ) : filteredCandidates?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <div className="py-12">
                      <EmptyState 
                        title="No candidates found" 
                        description="Add a candidate manually to get started."
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredCandidates?.map((candidate) => (
                  <TableRow key={candidate.id} className="hover:bg-slate-50/50 transition-colors">
                    <TableCell className="font-medium text-slate-900">
                      {candidate.firstName} {candidate.lastName}
                    </TableCell>
                    <TableCell className="text-slate-500">{candidate.email}</TableCell>
                    <TableCell className="text-slate-500">
                      {new Date(candidate.createdAt!).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {candidate.alignmentScore ? (
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          candidate.alignmentScore > 80 ? "bg-green-100 text-green-800" :
                          candidate.alignmentScore > 50 ? "bg-yellow-100 text-yellow-800" :
                          "bg-slate-100 text-slate-800"
                        }`}>
                          {candidate.alignmentScore}% Match
                        </span>
                      ) : (
                        <span className="text-slate-400 text-sm flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> Needs Analysis
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/candidates/${candidate.id}`}>
                        <Button variant="ghost" size="sm" className="hover:text-primary hover:bg-blue-50">
                          View Profile <Eye className="ml-2 w-4 h-4" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </Layout>
  );
}

function CreateCandidateDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const { mutate, isPending } = useCreateCandidate();
  
  const form = useForm<z.infer<typeof insertCandidateSchema>>({
    resolver: zodResolver(insertCandidateSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      resumeText: "",
    }
  });

  const onSubmit = (data: z.infer<typeof insertCandidateSchema>) => {
    mutate(data, {
      onSuccess: () => {
        onOpenChange(false);
        form.reset();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="shadow-lg shadow-primary/25"><Plus className="mr-2 w-4 h-4" /> Add Candidate</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Candidate</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl><Input placeholder="Jane" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl><Input placeholder="Doe" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl><Input type="email" placeholder="jane@example.com" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="resumeText"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Resume Text</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Paste resume content here..." 
                      className="min-h-[200px] font-mono text-xs" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isPending} className="w-full">
              {isPending ? "Adding..." : "Add Candidate"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
