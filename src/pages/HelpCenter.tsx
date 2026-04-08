import React from "react";
import LegalLayout from "../components/LegalLayout";
import { Lock, MessageSquare, Shield, TrendingUp, Mail } from "lucide-react";

export default function HelpCenter() {
  return (
    <LegalLayout 
      title="Help Center" 
      subtitle="We're here to support you in every step of your journey."
    >
      <div className="space-y-16">
        <section className="space-y-8">
          <div className="flex items-center space-x-3 text-brand-primary">
            <Lock className="w-6 h-6" />
            <h2 className="text-2xl font-bold m-0">Account & Login</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="card-resetly p-6 bg-brand-bg/30 border-brand-border">
              <h3 className="text-lg font-bold text-brand-dark mb-3">How do I create an account?</h3>
              <p className="text-gray-600 m-0">You can sign up using your email or Google account. After signing up, you can choose to stay anonymous or create a public profile.</p>
            </div>
            <div className="card-resetly p-6 bg-brand-bg/30 border-brand-border">
              <h3 className="text-lg font-bold text-brand-dark mb-3">Can I stay anonymous?</h3>
              <p className="text-gray-600 m-0">Yes. Resetly is anonymous-first. You can stay fully anonymous, create a public profile, or switch per post.</p>
            </div>
            <div className="card-resetly p-6 bg-brand-bg/30 border-brand-border">
              <h3 className="text-lg font-bold text-brand-dark mb-3">I forgot my password. What should I do?</h3>
              <p className="text-gray-600 m-0">Click on “Forgot Password” on the login page and follow the instructions to reset it via email.</p>
            </div>
          </div>
        </section>

        <section className="space-y-8">
          <div className="flex items-center space-x-3 text-brand-primary">
            <MessageSquare className="w-6 h-6" />
            <h2 className="text-2xl font-bold m-0">Posting & Content</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="card-resetly p-6 bg-brand-bg/30 border-brand-border">
              <h3 className="text-lg font-bold text-brand-dark mb-3">Can I post anonymously?</h3>
              <p className="text-gray-600 m-0">Yes, you can choose to post anonymously or publicly every time you create a post.</p>
            </div>
            <div className="card-resetly p-6 bg-brand-bg/30 border-brand-border">
              <h3 className="text-lg font-bold text-brand-dark mb-3">What kind of content should I share?</h3>
              <p className="text-gray-600 m-0">Share your thoughts, struggles, progress, or experiences. We value honesty over perfection.</p>
            </div>
            <div className="card-resetly p-6 bg-brand-bg/30 border-brand-border">
              <h3 className="text-lg font-bold text-brand-dark mb-3">What content is not allowed?</h3>
              <p className="text-gray-600 m-0">We do not allow promotion of alcohol consumption, harmful/abusive content, or harassment.</p>
            </div>
          </div>
        </section>

        <section className="space-y-8">
          <div className="flex items-center space-x-3 text-brand-primary">
            <Shield className="w-6 h-6" />
            <h2 className="text-2xl font-bold m-0">Reporting & Safety</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="card-resetly p-6 bg-brand-bg/30 border-brand-border">
              <h3 className="text-lg font-bold text-brand-dark mb-3">How do I report a post?</h3>
              <p className="text-gray-600 m-0">Click on the “Report” option on any post or comment and select a reason for reporting.</p>
            </div>
            <div className="card-resetly p-6 bg-brand-bg/30 border-brand-border">
              <h3 className="text-lg font-bold text-brand-dark mb-3">What happens after reporting?</h3>
              <p className="text-gray-600 m-0">Our moderation team reviews the content and may remove it, warn the user, or suspend the account.</p>
            </div>
          </div>
        </section>

        <section className="space-y-8">
          <div className="flex items-center space-x-3 text-brand-primary">
            <TrendingUp className="w-6 h-6" />
            <h2 className="text-2xl font-bold m-0">Progress Tracker</h2>
          </div>
          <div className="card-resetly p-8 bg-brand-bg/30 border-brand-border">
            <h3 className="text-xl font-bold text-brand-dark mb-4">How does the progress tracker work?</h3>
            <p className="text-gray-600 leading-relaxed m-0">
              You can track your days without alcohol and reflect on your journey at your own pace. It's meant to be a tool for awareness, not a source of pressure.
            </p>
          </div>
        </section>

        <section className="bg-brand-dark rounded-3xl p-10 text-white text-center space-y-6">
          <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto text-brand-secondary">
            <Mail className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-bold text-white m-0">Need more help?</h2>
          <p className="text-brand-secondary/80 font-medium max-w-md mx-auto">
            If you need further assistance, our support team is here for you.
          </p>
          <a href="mailto:support@resetly.app" className="inline-block text-2xl font-bold text-white hover:text-brand-secondary transition-colors">
            support@resetly.app
          </a>
        </section>
      </div>
    </LegalLayout>
  );
}
