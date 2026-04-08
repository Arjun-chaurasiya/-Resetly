import { Shield, Heart, Users, ExternalLink, Info } from "lucide-react";
import { Link } from "react-router-dom";

interface Props {
  onSeed?: () => void;
}

export default function NewsSidebar({ onSeed }: Props) {
  return (
    <div className="space-y-6">
      {onSeed && (
        <div className="card-resetly p-6 bg-brand-primary/5 border-brand-primary/10">
          <h2 className="text-xs font-bold uppercase tracking-widest text-brand-primary mb-4 flex items-center gap-2">
            <Info className="w-3.5 h-3.5" />
            Developer Tools
          </h2>
          <button 
            onClick={onSeed}
            className="btn-primary w-full text-xs py-2"
          >
            Seed 11 Sample Posts
          </button>
          <p className="text-[10px] text-gray-500 mt-3 text-center font-medium">
            Populate the feed with sample habit-building posts.
          </p>
        </div>
      )}

      <div className="card-resetly p-6">
        <h3 className="text-xs font-bold uppercase tracking-widest text-brand-secondary mb-6">Community Guidelines</h3>
        <ul className="space-y-6">
          {[
            { 
              icon: Shield, 
              title: "No judgment, ever.",
              desc: "We are all here to grow. Labels and expectations stay at the door."
            },
            { 
              icon: Heart, 
              title: "Support over advice.",
              desc: "Listen first. Share your experience rather than telling others what to do."
            },
            { 
              icon: Users, 
              title: "Respect privacy.",
              desc: "What's shared here stays here. Honor the anonymity of others."
            }
          ].map((item, i) => (
            <li key={i} className="flex items-start space-x-4 group">
              <div className="w-8 h-8 bg-brand-bg rounded-lg flex items-center justify-center text-brand-primary group-hover:bg-brand-primary group-hover:text-white transition-colors">
                <item.icon className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-brand-dark">{item.title}</h4>
                <p className="text-xs text-gray-500 font-medium leading-relaxed">{item.desc}</p>
              </div>
            </li>
          ))}
        </ul>
        <Link to="/guidelines" className="inline-flex items-center space-x-2 mt-8 text-xs font-bold text-brand-primary hover:underline">
          <span>Read full guidelines</span>
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>

      <div className="card-resetly p-6 bg-brand-dark text-white relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
        <div className="relative z-10">
          <h3 className="text-lg font-bold mb-2">Need immediate help?</h3>
          <p className="text-xs text-brand-secondary font-medium mb-6 leading-relaxed">If you're in crisis or need professional support, please reach out to these services.</p>
          <a 
            href="https://www.samhsa.gov/find-help/national-helpline" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center justify-center space-x-2 w-full py-2.5 bg-white text-brand-dark rounded-full text-xs font-bold hover:bg-brand-secondary transition-colors"
          >
            <span>Find Resources</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      <div className="px-6 py-4 flex flex-wrap gap-x-4 gap-y-2 justify-center">
        {[
          { name: "About", path: "/about" },
          { name: "Guidelines", path: "/guidelines" },
          { name: "Privacy", path: "/privacy" },
          { name: "Terms", path: "/terms" },
          { name: "Help", path: "/help" },
          { name: "Admin", path: "/admin" }
        ].map(link => (
          <Link key={link.name} to={link.path} className="text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-brand-primary transition-colors">
            {link.name}
          </Link>
        ))}
      </div>
      <p className="text-[10px] text-gray-400 text-center font-medium italic">Resetly © 2026. One day at a time.</p>
    </div>
  );
}
