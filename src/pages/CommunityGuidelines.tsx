import React from "react";
import LegalLayout from "../components/LegalLayout";
import { CheckCircle, XCircle, Shield } from "lucide-react";

export default function CommunityGuidelines() {
  return (
    <LegalLayout 
      title="Community Guidelines" 
      subtitle="A safe, respectful, and judgment-free space for everyone."
      heroGradient="bg-brand-dark"
    >
      <div className="space-y-12">
        <section className="space-y-6">
          <p className="text-xl text-gray-700 leading-relaxed font-medium">
            Resetly is built to be a safe, respectful, and judgment-free space. We’re here to support each other — not to promote harmful habits.
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <section className="space-y-6">
            <div className="flex items-center space-x-3 text-brand-primary">
              <CheckCircle className="w-6 h-6" />
              <h2 className="text-2xl font-bold m-0">What’s Allowed:</h2>
            </div>
            <ul className="space-y-4 text-gray-600 list-none pl-0">
              <li className="flex items-start space-x-3">
                <span className="text-brand-primary font-bold mt-1">•</span>
                <span>Sharing personal thoughts and experiences</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-brand-primary font-bold mt-1">•</span>
                <span>Talking about struggles or progress</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-brand-primary font-bold mt-1">•</span>
                <span>Honest reflections (even after drinking)</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-brand-primary font-bold mt-1">•</span>
                <span>Asking for support or advice</span>
              </li>
            </ul>
          </section>

          <section className="space-y-6">
            <div className="flex items-center space-x-3 text-red-500">
              <XCircle className="w-6 h-6" />
              <h2 className="text-2xl font-bold m-0 text-red-500">What’s Not Allowed:</h2>
            </div>
            <ul className="space-y-4 text-gray-600 list-none pl-0">
              <li className="flex items-start space-x-3">
                <span className="text-red-500 font-bold mt-1">•</span>
                <span>Promoting alcohol consumption</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-red-500 font-bold mt-1">•</span>
                <span>Encouraging excessive drinking</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-red-500 font-bold mt-1">•</span>
                <span>Sharing alcohol brands or advertisements</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-red-500 font-bold mt-1">•</span>
                <span>Toxic, abusive, or harmful behavior</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-red-500 font-bold mt-1">•</span>
                <span>Harassment or judgment</span>
              </li>
            </ul>
          </section>
        </div>

        <section className="bg-brand-primary/5 p-10 rounded-3xl border border-brand-primary/10 space-y-8">
          <div className="flex items-center space-x-3 text-brand-primary">
            <Shield className="w-6 h-6" />
            <h2 className="text-2xl font-bold m-0">How to Show Up:</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              "Be respectful",
              "Be honest",
              "Support others",
              "No judgment"
            ].map((item, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-brand-border text-center">
                <p className="font-bold text-brand-dark m-0">{item}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="pt-12 border-t border-brand-border text-center">
          <p className="text-gray-500 font-medium italic max-w-2xl mx-auto">
            Resetly is not about perfection. It’s about awareness, honesty, and starting again — one step at a time.
          </p>
        </div>
      </div>
    </LegalLayout>
  );
}
