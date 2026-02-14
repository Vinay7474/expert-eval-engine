import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useRoleBlueprints, useCreateRoleBlueprint } from "@/hooks/use-role-blueprints";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { Plus, FileText, Search, Sliders, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertRoleBlueprintSchema } from "@shared/schema";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/use-auth";

// Extend schema to validate signals properly
const formSchema = insertRoleBlueprintSchema.extend({
  signals: z.array(z.object({
    name: z.string().min(1, "Required"),
    description: z.string().min(1, "Required"),
    weight: z.number().min(0).max(1),
    minimumScore: z.number().min(1).max(5),
    critical: z.boolean(),
  })).min(1, "At least one signal is required")
});

export default function RoleBlueprintsPage() {
  const { data: blueprints, isLoading } = useRoleBlueprints();
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const filteredBlueprints = blueprints?.filter(b => 
    b.roleName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 font-display">Role Blueprints</h1>
            <p className="text-slate-500 mt-1">Define the DNA of your ideal candidates.</p>
          </div>
          <CreateBlueprintDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4 bg-white p-2 rounded-xl border border-slate-200 shadow-sm max-w-md">
          <Search className="w-5 h-5 text-slate-400 ml-2" />
          <Input 
            placeholder="Search roles..." 
            className="border-none shadow-none focus-visible:ring-0"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
             {[1,2,3].map(i => <div key={i} className="h-48 bg-slate-100 rounded-2xl animate-pulse" />)}
          </div>
        ) : filteredBlueprints?.length === 0 ? (
          <EmptyState 
            title="No blueprints found" 
            description="Create a role blueprint to start evaluating candidates."
            action={<Button onClick={() => setIsDialogOpen(true)}><Plus className="mr-2 w-4 h-4"/> Create Blueprint</Button>}
          />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBlueprints?.map((blueprint) => (
              <Card key={blueprint.id} className="group hover:shadow-lg transition-all duration-300 border-slate-200">
                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                      <FileText className="w-5 h-5" />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-slate-900">{blueprint.roleName}</h3>
                    <p className="text-sm text-slate-500 line-clamp-2 mt-1">{blueprint.description}</p>
                  </div>
                  <div className="pt-4 flex flex-wrap gap-2">
                    {blueprint.signals.slice(0, 3).map((s, i) => (
                      <span key={i} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-md font-medium">
                        {s.name}
                      </span>
                    ))}
                    {blueprint.signals.length > 3 && (
                      <span className="px-2 py-1 bg-slate-100 text-slate-400 text-xs rounded-md">+{blueprint.signals.length - 3}</span>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

function CreateBlueprintDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const { mutate, isPending } = useCreateRoleBlueprint();
  const { user } = useAuth();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      roleName: "",
      description: "",
      signals: [{ name: "", description: "", weight: 0.2, minimumScore: 3, critical: false }],
      createdBy: user?.id || "unknown", // This should be handled by backend usually, but schema requires it
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "signals"
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    // Basic validation sum check
    const totalWeight = data.signals.reduce((sum, s) => sum + s.weight, 0);
    if (Math.abs(totalWeight - 1) > 0.01) {
      form.setError("root", { message: `Weights must sum to 1.0 (Current: ${totalWeight.toFixed(2)})` });
      return;
    }

    mutate({ ...data, createdBy: user?.id || "unknown" }, {
      onSuccess: () => {
        onOpenChange(false);
        form.reset();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="shadow-lg shadow-primary/25"><Plus className="mr-2 w-4 h-4" /> Create Blueprint</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Role Blueprint</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="roleName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role Name</FormLabel>
                  <FormControl><Input placeholder="e.g. Senior Frontend Engineer" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl><Input placeholder="Brief overview of the role..." {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Separator />
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-slate-900">Signals</h3>
                <Button type="button" variant="outline" size="sm" onClick={() => append({ name: "", description: "", weight: 0.1, minimumScore: 3, critical: false })}>
                  <Plus className="w-4 h-4 mr-2" /> Add Signal
                </Button>
              </div>
              
              {form.formState.errors.root && (
                <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                  {form.formState.errors.root.message}
                </div>
              )}

              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 relative group">
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="icon" 
                      className="absolute top-2 right-2 text-slate-400 hover:text-red-500"
                      onClick={() => remove(index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                    
                    <div className="grid gap-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name={`signals.${index}.name`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs">Signal Name</FormLabel>
                              <FormControl><Input className="bg-white" placeholder="e.g. React Proficiency" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                         <FormField
                          control={form.control}
                          name={`signals.${index}.critical`}
                          render={({ field }) => (
                            <FormItem className="flex flex-col justify-end pb-2">
                              <div className="flex items-center gap-2">
                                <FormControl>
                                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                                </FormControl>
                                <FormLabel className="text-sm font-normal">Critical Signal?</FormLabel>
                              </div>
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name={`signals.${index}.description`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs">Description (Prompt Context)</FormLabel>
                            <FormControl><Input className="bg-white" placeholder="What should the AI look for?" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-2 gap-8">
                        <FormField
                          control={form.control}
                          name={`signals.${index}.weight`}
                          render={({ field }) => (
                            <FormItem>
                              <div className="flex justify-between mb-2">
                                <FormLabel className="text-xs">Weight</FormLabel>
                                <span className="text-xs text-slate-500">{field.value.toFixed(2)}</span>
                              </div>
                              <FormControl>
                                <Slider 
                                  min={0} max={1} step={0.05} 
                                  value={[field.value]} 
                                  onValueChange={(val) => field.onChange(val[0])} 
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`signals.${index}.minimumScore`}
                          render={({ field }) => (
                            <FormItem>
                              <div className="flex justify-between mb-2">
                                <FormLabel className="text-xs">Min Score (1-5)</FormLabel>
                                <span className="text-xs text-slate-500">{field.value}</span>
                              </div>
                              <FormControl>
                                <Slider 
                                  min={1} max={5} step={1} 
                                  value={[field.value]} 
                                  onValueChange={(val) => field.onChange(val[0])} 
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Button type="submit" disabled={isPending} className="w-full">
              {isPending ? "Creating..." : "Create Blueprint"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
