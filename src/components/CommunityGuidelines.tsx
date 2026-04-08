import React from "react";
import Markdown from "react-markdown";

const guidelines = `
# Community Guidelines

## 🌿 Purpose
Resetly is a safe, judgment-free space to reflect on habits and share thoughts.

## ✅ Allowed Content
- Personal thoughts and struggles  
- Progress updates (e.g., sober days)  
- Honest experiences (including relapse)  
- Asking for support or advice  

## ❌ Not Allowed Content
- Promoting alcohol consumption  
- Encouraging heavy drinking  
- Alcohol brand promotions  
- Toxic, abusive, or hateful language  
- Harassment or bullying  

## ⚠️ Content Warning System
If harmful content is detected, we will warn you. This platform is for support and awareness.

## 🤝 Community Behavior
- Be respectful  
- No judgment  
- Support others  
`;

export default function CommunityGuidelines({ onClose }: { onClose?: () => void }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 max-w-2xl mx-auto">
      <div className="prose prose-indigo max-w-none">
        <Markdown>{guidelines}</Markdown>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="mt-8 w-full py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
        >
          I Understand
        </button>
      )}
    </div>
  );
}
