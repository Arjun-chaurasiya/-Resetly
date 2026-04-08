import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { cn } from "../lib/utils";

interface LegalLayoutProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  heroGradient?: string;
}

export default function LegalLayout({ title, subtitle, children, heroGradient = "gradient-brand" }: LegalLayoutProps) {
  return (
    <div className="min-h-screen bg-brand-bg py-12 px-4 selection:bg-brand-primary/30">
      <div className="max-w-4xl mx-auto">
        <Link to="/" className="inline-flex items-center space-x-2 text-gray-500 hover:text-brand-primary mb-8 transition-colors group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-bold">Back to Home</span>
        </Link>

        <div className="card-resetly overflow-hidden bg-white">
          <div className={cn("h-48 flex items-center justify-center relative overflow-hidden", heroGradient)}>
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <div className="absolute top-10 left-10 w-64 h-64 border border-white rounded-full"></div>
              <div className="absolute bottom-10 right-10 w-96 h-96 border border-white rounded-full"></div>
            </div>
            <div className="text-center text-white relative z-10 px-6">
              <h1 className="text-4xl md:text-5xl font-bold mb-3 tracking-tight">{title}</h1>
              {subtitle && <p className="text-white/80 font-medium text-lg">{subtitle}</p>}
            </div>
          </div>

          <div className="p-8 md:p-16">
            <div className="prose max-w-none">
              {children}
            </div>
          </div>
        </div>

        <div className="mt-12 text-center text-gray-400 text-sm font-medium italic">
          Resetly exists to support people — not judge them.
        </div>
      </div>
    </div>
  );
}
