import React from "react";
import LegalLayout from "../components/LegalLayout";

export default function PrivacyPolicy() {
  return (
    <LegalLayout 
      title="Privacy Policy" 
      subtitle="Your privacy is important to us. Resetly is designed to provide a safe and anonymous space."
    >
      <div className="space-y-12">
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-brand-dark m-0">Introduction</h2>
          <p className="text-gray-600 leading-relaxed m-0">
            Resetly is designed to provide a safe and anonymous space, and we are committed to protecting your data. This Privacy Policy explains how we collect, use, and protect your information.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-brand-dark m-0">Information We Collect</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card-resetly p-6 bg-brand-bg/30 border-brand-border">
              <h3 className="text-lg font-bold text-brand-dark mb-3">1. Account Information</h3>
              <ul className="space-y-2 text-gray-600 m-0 list-disc pl-5">
                <li>Email address</li>
                <li>Password (encrypted)</li>
              </ul>
            </div>
            <div className="card-resetly p-6 bg-brand-bg/30 border-brand-border">
              <h3 className="text-lg font-bold text-brand-dark mb-3">2. Profile Information</h3>
              <ul className="space-y-2 text-gray-600 m-0 list-disc pl-5">
                <li>Name (optional)</li>
                <li>Profile image (optional)</li>
                <li>Bio (optional)</li>
              </ul>
            </div>
            <div className="card-resetly p-6 bg-brand-bg/30 border-brand-border">
              <h3 className="text-lg font-bold text-brand-dark mb-3">3. Content</h3>
              <ul className="space-y-2 text-gray-600 m-0 list-disc pl-5">
                <li>Posts</li>
                <li>Comments</li>
                <li>Reactions</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="bg-brand-primary/5 p-8 rounded-3xl border border-brand-primary/10 space-y-4">
          <h2 className="text-2xl font-bold text-brand-primary m-0">Anonymous Usage</h2>
          <p className="text-gray-700 leading-relaxed m-0 font-medium">
            Anonymous posts do NOT reveal your identity publicly. Your identity is securely stored but never exposed to other users when you choose to post anonymously.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-brand-dark m-0">How We Use Your Information</h2>
          <p className="text-gray-600 leading-relaxed m-0">
            We use your data to:
          </p>
          <ul className="space-y-2 text-gray-600 list-disc pl-5">
            <li>Provide and improve our services</li>
            <li>Maintain platform safety</li>
            <li>Personalize your experience</li>
          </ul>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-brand-dark m-0">Data Sharing</h2>
          <p className="text-gray-600 leading-relaxed m-0">
            We do NOT sell your personal data or share your identity with other users. We may share data only if required by law or to protect users and platform safety.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-brand-dark m-0">Your Rights</h2>
          <p className="text-gray-600 leading-relaxed m-0">
            You can update your profile, delete your account, or request data removal at any time.
          </p>
        </section>

        <section className="pt-12 border-t border-brand-border text-center">
          <p className="text-gray-500 font-medium">
            Questions? Contact us at <a href="mailto:privacy@resetly.app" className="text-brand-primary hover:underline">privacy@resetly.app</a>
          </p>
        </section>
      </div>
    </LegalLayout>
  );
}
