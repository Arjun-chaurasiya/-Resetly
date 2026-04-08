import React from "react";
import LegalLayout from "../components/LegalLayout";
import { Heart } from "lucide-react";

export default function About() {
  return (
    <LegalLayout 
      title="Why Resetly Exists" 
      subtitle="Start again. No judgment."
    >
      <div className="space-y-12">
        <section className="space-y-6">
          <p className="text-2xl text-gray-700 leading-relaxed font-medium">
            Resetly was created for people who just want a place to be honest.
          </p>
          <p className="text-lg text-gray-600 leading-relaxed">
            Not everyone wants advice. Not everyone wants labels. Sometimes, you just want to say:
          </p>
        </section>

        <section className="bg-brand-bg p-10 rounded-3xl border border-brand-border italic text-brand-dark space-y-4 text-center">
          <p className="text-3xl font-bold">“I’m trying”</p>
          <p className="text-3xl font-bold">“I’m struggling”</p>
          <p className="text-3xl font-bold">“I don’t know what I’m doing”</p>
          <p className="mt-8 not-italic text-xl font-medium text-gray-500">And that’s okay.</p>
        </section>

        <section className="space-y-6">
          <h2 className="text-3xl font-bold text-brand-dark m-0">Our Mission</h2>
          <p className="text-lg text-gray-600 leading-relaxed m-0">
            Resetly is here to give you that space. We believe that awareness and honesty are the first steps toward any meaningful change. By providing a platform where anonymity is respected and judgment is replaced with support, we help people navigate their relationship with alcohol at their own pace.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-3xl font-bold text-brand-dark m-0">Not About Perfection</h2>
          <p className="text-lg text-gray-600 leading-relaxed m-0">
            Resetly is not about perfection. It’s about awareness, honesty, and starting again — one step at a time. We focus on the human side of habit change, acknowledging that the path is rarely linear.
          </p>
        </section>

        <div className="pt-12 border-t border-brand-border flex flex-col items-center justify-center space-y-4">
          <div className="flex items-center space-x-2 text-brand-primary">
            <Heart className="w-6 h-6 fill-current" />
            <span className="text-xl font-bold">You're not alone.</span>
          </div>
          <p className="text-gray-500 font-medium">Take it one day at a time.</p>
        </div>
      </div>
    </LegalLayout>
  );
}
