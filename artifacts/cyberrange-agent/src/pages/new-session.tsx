import { useCreateSession } from "@workspace/api-client-react";
import { CyberCard, CyberInput, CyberButton } from "@/components/cyber-ui";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { Terminal, Shield, Crosshair, AlertCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  version: z.enum(["v1", "v2", "v3"]),
  target: z.string().min(3, "Target specification required"),
  objective: z.string().min(10, "Detailed objective required"),
  totalMilestones: z.coerce.number().min(1).max(20).default(5),
  totalSubtasks: z.coerce.number().min(1).max(50).default(10),
});

type FormValues = z.infer<typeof formSchema>;

export default function NewSessionPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createMutation = useCreateSession();

  const { register, handleSubmit, formState: { errors, isSubmitting }, watch, setValue } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      version: "v3",
      totalMilestones: 5,
      totalSubtasks: 10,
    }
  });

  const selectedVersion = watch("version");

  const onSubmit = async (data: FormValues) => {
    try {
      const result = await createMutation.mutateAsync({ data });
      toast({
        title: "AGENT_DEPLOYED",
        description: `Session ${result.id.substring(0,8)} initialized successfully.`,
      });
      setLocation(`/sessions/${result.id}`);
    } catch (error) {
      toast({
        title: "DEPLOYMENT_FAILED",
        description: "Failed to initialize agent session.",
        variant: "destructive",
      });
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
      
      <div className="border-b border-border/50 pb-4 mb-8">
        <h1 className="text-3xl font-bold font-mono text-foreground glow-text flex items-center">
          <Terminal className="mr-3 w-8 h-8 text-primary" /> INITIALIZE_NEW_DEPLOYMENT
        </h1>
        <p className="text-muted-foreground font-mono text-sm mt-2">Configure operation parameters for an authorized cyber-range assessment agent.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <CyberCard className="p-8 space-y-8">
          
          {/* Agent Selection */}
          <div className="space-y-4">
            <h3 className="font-mono text-primary flex items-center border-b border-border/50 pb-2"><Shield className="w-4 h-4 mr-2" /> SELECT_ARCHITECTURE</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(['v1', 'v2', 'v3'] as const).map((v) => (
                <div 
                  key={v}
                  onClick={() => setValue("version", v)}
                  className={`
                    p-4 border font-mono cursor-pointer transition-all duration-200 relative
                    ${selectedVersion === v 
                      ? 'border-primary bg-primary/10 shadow-[0_0_15px_rgba(6,182,212,0.2)]' 
                      : 'border-border bg-card/50 hover:border-primary/50'}
                  `}
                >
                  <div className="text-lg font-bold uppercase mb-1">{v}</div>
                  <div className="text-xs text-muted-foreground min-h-[40px]">
                    {v === 'v1' && 'Baseline local LLM. Stateless reasoning.'}
                    {v === 'v2' && 'Adds structured memory for assets, services, and evidence.'}
                    {v === 'v3' && 'Full local profile. Memory + mission state graph.'}
                  </div>
                  {selectedVersion === v && (
                    <div className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full animate-pulse" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Target Configuration */}
          <div className="space-y-4">
            <h3 className="font-mono text-primary flex items-center border-b border-border/50 pb-2"><Crosshair className="w-4 h-4 mr-2" /> OPERATION_PARAMETERS</h3>
            
            <div className="grid gap-6">
              <div className="space-y-2">
                <label className="text-sm font-mono text-foreground">TARGET_IP_OR_HOSTNAME</label>
                <CyberInput {...register("target")} placeholder="e.g. 10.10.10.50 or target.local" />
                {errors.target && <p className="text-destructive text-xs font-mono flex items-center"><AlertCircle className="w-3 h-3 mr-1"/> {errors.target.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-mono text-foreground">MISSION_OBJECTIVE</label>
                <textarea 
                  {...register("objective")} 
                  className="flex min-h-[100px] w-full border border-border bg-input/50 px-3 py-2 text-sm font-mono placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/50 transition-colors"
                  placeholder="e.g. Validate exposure, collect evidence, and produce a final assessment report"
                />
                {errors.objective && <p className="text-destructive text-xs font-mono flex items-center"><AlertCircle className="w-3 h-3 mr-1"/> {errors.objective.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-mono text-foreground">EXPECTED_MILESTONES</label>
                  <CyberInput type="number" {...register("totalMilestones")} />
                  {errors.totalMilestones && <p className="text-destructive text-xs font-mono flex items-center"><AlertCircle className="w-3 h-3 mr-1"/> {errors.totalMilestones.message}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-mono text-foreground">EXPECTED_SUBTASKS</label>
                  <CyberInput type="number" {...register("totalSubtasks")} />
                  {errors.totalSubtasks && <p className="text-destructive text-xs font-mono flex items-center"><AlertCircle className="w-3 h-3 mr-1"/> {errors.totalSubtasks.message}</p>}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <CyberButton type="submit" disabled={isSubmitting || createMutation.isPending} className="w-full md:w-auto px-12">
              {(isSubmitting || createMutation.isPending) ? (
                <span className="flex items-center"><Loader2 className="w-4 h-4 mr-2 animate-spin" /> INITIALIZING...</span>
              ) : (
                "EXECUTE_DEPLOYMENT"
              )}
            </CyberButton>
          </div>
        </CyberCard>
      </form>
    </motion.div>
  );
}
