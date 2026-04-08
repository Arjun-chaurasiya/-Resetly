import React from "react";
import LegalLayout from "../components/LegalLayout";

export default function TermsOfService() {
  return (
    <LegalLayout 
      title="Terms of Service" 
      subtitle="By using Resetly, you agree to these terms."
    >
      <div className="space-y-12">
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-brand-dark m-0">Acceptance of Terms</h2>
          <p className="text-gray-600 leading-relaxed m-0">
            By using Resetly, you agree to these terms. If you do not agree to these terms, you must not use the platform.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-brand-dark m-0">Use of the Platform</h2>
          <p className="text-gray-600 leading-relaxed m-0">
            Resetly is intended for sharing thoughts, reflecting on habits, and supporting others. It is a judgment-free space for people to navigate their relationship with alcohol.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-brand-dark m-0">User Responsibilities</h2>
          <p className="text-gray-600 leading-relaxed m-0">
            You agree to:
          </p>
          <ul className="space-y-2 text-gray-600 list-disc pl-5">
            <li>Use the platform respectfully</li>
            <li>Not post harmful or abusive content</li>
            <li>Not promote alcohol consumption</li>
            <li>Not misuse anonymity</li>
          </ul>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-brand-dark m-0">Content Ownership</h2>
          <p className="text-gray-600 leading-relaxed m-0">
            You own the content you post. You grant Resetly a license to display and use content for platform functionality.
          </p>
        </section>

        <section className="bg-red-50 p-8 rounded-3xl border border-red-100 space-y-4">
          <h2 className="text-2xl font-bold text-red-600 m-0">Prohibited Activities</h2>
          <p className="text-red-700 leading-relaxed m-0 font-medium">
            You must NOT harass or abuse others, post illegal content, promote harmful behavior, or spam or misuse the platform.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-brand-dark m-0">Moderation</h2>
          <p className="text-gray-600 leading-relaxed m-0">
            Resetly reserves the right to remove content, suspend or terminate accounts, and enforce community guidelines.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-brand-dark m-0">Limitation of Liability</h2>
          <p className="text-gray-600 leading-relaxed m-0 italic">
            Resetly is provided “as is.” We are not responsible for user-generated content or decisions made based on platform content.
          </p>
        </section>

        <section className="pt-12 border-t border-brand-border text-center">
          <p className="text-gray-500 font-medium">
            Questions? Contact us at <a href="mailto:legal@resetly.app" className="text-brand-primary hover:underline">legal@resetly.app</a>
          </p>
        </section>
      </div>
    </LegalLayout>
  );
}
