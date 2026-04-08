import React from "react";
import { User as UserIcon } from "lucide-react";
import { cn } from "../lib/utils";

interface Props {
  src?: string | null;
  name?: string | null;
  uid?: string;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

const gradients = [
  "bg-gradient-to-br from-red-400 to-red-600 text-white",
  "bg-gradient-to-br from-blue-400 to-blue-600 text-white",
  "bg-gradient-to-br from-green-400 to-green-600 text-white",
  "bg-gradient-to-br from-yellow-400 to-yellow-600 text-white",
  "bg-gradient-to-br from-purple-400 to-purple-600 text-white",
  "bg-gradient-to-br from-pink-400 to-pink-600 text-white",
  "bg-gradient-to-br from-indigo-400 to-indigo-600 text-white",
  "bg-gradient-to-br from-orange-400 to-orange-600 text-white",
  "bg-gradient-to-br from-teal-400 to-teal-600 text-white",
  "bg-gradient-to-br from-cyan-400 to-cyan-600 text-white",
];

export default function UserAvatar({ src, name, uid, className, size = "md" }: Props) {
  const getInitial = () => {
    if (!name) return "?";
    return name.charAt(0).toUpperCase();
  };

  const getGradient = () => {
    if (!uid) return gradients[0];
    let hash = 0;
    for (let i = 0; i < uid.length; i++) {
      hash = uid.charCodeAt(i) + ((hash << 5) - hash);
    }
    return gradients[Math.abs(hash) % gradients.length];
  };

  const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-base",
    xl: "w-20 h-20 text-xl",
  };

  if (src) {
    return (
      <div className={cn("rounded-full overflow-hidden border border-gray-100", sizeClasses[size], className)}>
        <img src={src} alt={name || ""} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
      </div>
    );
  }

  return (
    <div className={cn(
      "rounded-full flex items-center justify-center font-bold border border-white shadow-sm",
      getGradient(),
      sizeClasses[size],
      className
    )}>
      {name ? getInitial() : <UserIcon className="w-1/2 h-1/2" />}
    </div>
  );
}
