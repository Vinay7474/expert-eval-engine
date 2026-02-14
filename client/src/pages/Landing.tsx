import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, Bot, BrainCircuit, LineChart } from "lucide-react";
import heroImg from "@assets/hero.jpg"; // Mock import for structure

export default function Landing() {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;
  if (user) return <Redirect to="/dashboard" />;

  const features = [
    {
      icon: <BrainCircuit className="w-6 h-6 text-primary" />,
      title: "AI-Powered Analysis",
      description: "Automatically extract key signals from resumes and portfolios based on your custom blueprints."
    },
    {
      icon: <Bot className="w-6 h-6 text-primary" />,
      title: "Expert-in-the-Loop",
      description: "AI assists, but experts decide. Our interface puts evidence directly in front of evaluators."
    },
    {
      icon: <LineChart className="w-6 h-6 text-primary" />,
      title: "Data-Driven Hiring",
      description: "Make decisions based on structured scoring and evidence, not just gut feeling."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <BrainCircuit className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold font-display text-slate-900">EvalEngine</span>
          </div>
          <Button onClick={() => window.location.href = "/api/login"} className="font-medium">
            Login
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 lg:py-32 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-center">
            <div className="space-y-8 animate-in slide-in-from-left duration-700">
              <h1 className="text-4xl lg:text-6xl font-bold font-display text-slate-900 leading-[1.1]">
                Hire with <span className="text-primary">Precision</span>, Not Just Intuition.
              </h1>
              <p className="text-lg lg:text-xl text-slate-600 leading-relaxed max-w-xl">
                Define the perfect role blueprint, upload candidates, and let our AI agents extract the evidence you need for expert evaluation.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Button 
                  size="lg" 
                  className="h-14 px-8 text-lg shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 transition-all"
                  onClick={() => window.location.href = "/api/login"}
                >
                  Get Started <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg bg-white">
                  View Demo
                </Button>
              </div>
              <div className="flex items-center gap-6 text-sm text-slate-500 pt-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>Free generic tier</span>
                </div>
              </div>
            </div>
            
            <div className="relative animate-in slide-in-from-right duration-1000 delay-200">
              <div className="absolute -inset-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur-2xl opacity-20"></div>
              {/* Abstract UI Mockup */}
              <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 aspect-[4/3] flex flex-col gap-4 overflow-hidden">
                <div className="flex items-center gap-4 mb-2">
                  <div className="w-12 h-12 rounded-full bg-slate-100"></div>
                  <div className="space-y-2">
                    <div className="h-4 w-32 bg-slate-100 rounded"></div>
                    <div className="h-3 w-20 bg-slate-100 rounded"></div>
                  </div>
                </div>
                <div className="flex-1 bg-slate-50 rounded-xl p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="h-4 w-24 bg-slate-200 rounded"></div>
                    <div className="h-6 w-12 bg-green-100 rounded-full"></div>
                  </div>
                  <div className="h-2 w-full bg-slate-200 rounded"></div>
                  <div className="h-2 w-3/4 bg-slate-200 rounded"></div>
                  <div className="mt-4 h-24 bg-white border border-slate-100 rounded-lg shadow-sm"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-white border-t border-slate-100">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold font-display text-slate-900 mb-4">Why EvalEngine?</h2>
            <p className="text-slate-600">We bridge the gap between AI efficiency and human expertise.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <div key={i} className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:border-primary/20 hover:shadow-lg transition-all duration-300">
                <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-slate-950 text-slate-400">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <BrainCircuit className="w-3 h-3 text-white" />
            </div>
            <span className="text-white font-bold">EvalEngine</span>
          </div>
          <div className="text-sm">
            © 2024 EvalEngine Inc. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
