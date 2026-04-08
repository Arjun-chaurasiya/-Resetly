import React from "react";
import { Link } from "react-router-dom";
import { 
  CheckCircle2, 
  Users, 
  TrendingUp, 
  MessageSquare, 
  ShieldCheck,
  ArrowRight,
  Heart,
  Sparkles
} from "lucide-react";
import { cn } from "../lib/utils";
import { motion } from "motion/react";

const Logo = ({ className = "w-10 h-10" }: { className?: string }) => (
  <motion.div 
    whileHover={{ scale: 1.05, rotate: 5 }}
    className={cn("relative flex items-center justify-center rounded-xl overflow-hidden gradient-brand shadow-sm", className)}
  >
    <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      <circle cx="12" cy="11" r="1.5" fill="white" />
      <path d="M15 9l4-4m0 0h-3m3 0v3" />
    </svg>
  </motion.div>
);

export default function Landing() {
  return (
    <div className="min-h-screen bg-brand-bg selection:bg-brand-primary/30 overflow-x-hidden">
      {/* Navigation */}
      <motion.nav 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="max-w-7xl mx-auto px-6 py-8 flex items-center justify-between"
      >
        <div className="flex items-center space-x-3">
          <Logo className="w-10 h-10" />
          <span className="text-2xl font-bold text-brand-dark tracking-tight">Resetly</span>
        </div>
        <div className="flex items-center space-x-6">
          <Link to="/about" className="text-sm font-semibold text-gray-600 hover:text-brand-primary transition-colors">About</Link>
          <Link to="/login" className="btn-primary py-2 px-6 text-sm">Sign In</Link>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <header className="max-w-7xl mx-auto px-6 pt-16 pb-32 flex flex-col lg:flex-row items-center gap-16">
        <motion.div 
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="lg:w-1/2 space-y-10"
        >
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center space-x-2 px-4 py-1.5 bg-brand-primary/10 text-brand-primary rounded-full text-xs font-bold tracking-widest uppercase"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Start again. No judgment.</span>
          </motion.div>
          <h1 className="text-6xl md:text-8xl font-bold text-brand-dark leading-[0.9] tracking-tighter">
            A safe space to talk about your <span className="text-gradient">habits.</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-lg leading-relaxed font-medium">
            Whether you're trying to reduce, quit, or just understand your relationship with alcohol, Resetly lets you share your thoughts freely — anonymously or openly.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
            <Link to="/login" className="btn-primary text-lg px-10 py-4 w-full sm:w-auto group">
              Get Started
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/login" className="btn-secondary text-lg px-10 py-4 w-full sm:w-auto">
              Share a Thought
            </Link>
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="lg:w-1/2 relative"
        >
          <motion.div 
            whileHover={{ rotate: 0, scale: 1.02 }}
            className="relative z-10 rounded-[32px] overflow-hidden shadow-2xl border-8 border-white transform rotate-2 transition-all duration-700"
          >
            <img 
              src="https://picsum.photos/seed/resetly-hero-v2/1000/800" 
              alt="Resetly App Preview" 
              className="w-full h-auto object-cover"
              referrerPolicy="no-referrer"
            />
          </motion.div>
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.2, 0.3, 0.2]
            }}
            transition={{ duration: 8, repeat: Infinity }}
            className="absolute -top-20 -right-20 w-64 h-64 bg-brand-primary/20 rounded-full blur-[100px]"
          />
          <motion.div 
            animate={{ 
              scale: [1.2, 1, 1.2],
              opacity: [0.2, 0.3, 0.2]
            }}
            transition={{ duration: 10, repeat: Infinity }}
            className="absolute -bottom-20 -left-20 w-80 h-80 bg-brand-secondary/20 rounded-full blur-[100px]"
          />
        </motion.div>
      </header>

      {/* Value Proposition Section */}
      <section className="bg-brand-dark py-32 text-white overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-10 left-10 w-96 h-96 border border-white rounded-full"></div>
          <div className="absolute bottom-10 right-10 w-[500px] h-[500px] border border-white rounded-full"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mb-24"
          >
            <h2 className="text-5xl md:text-6xl font-bold mb-8 leading-tight">Why Resetly?</h2>
            <p className="text-xl text-brand-secondary leading-relaxed font-medium">A space where you can be yourself, without the pressure of perfection. We focus on the human side of habit change.</p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            {[
              {
                icon: ShieldCheck,
                title: "No Judgment",
                desc: "Speak freely without pressure, labels, or expectations."
              },
              {
                icon: Users,
                title: "Anonymous First",
                desc: "Stay anonymous or share openly — your choice."
              },
              {
                icon: MessageSquare,
                title: "Real Conversations",
                desc: "No filters, no fake posts — just honest thoughts."
              },
              {
                icon: TrendingUp,
                title: "Focus on Growth",
                desc: "Track your journey, reflect, and move forward at your own pace."
              }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="space-y-6 group"
              >
                <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center text-brand-secondary group-hover:bg-brand-secondary group-hover:text-brand-dark transition-all duration-300">
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold">{feature.title}</h3>
                <p className="text-brand-secondary/80 leading-relaxed font-medium">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6 space-y-40">
          {[
            {
              num: "01",
              title: "Share Your Thoughts",
              desc: "Post what you're feeling — whether it's a struggle, a win, or just a random thought. Choose how you want to show up: Anonymous or Public profile. You can switch anytime, even per post.",
              img: "https://picsum.photos/seed/thoughts-v2/800/600",
              reverse: false
            },
            {
              num: "02",
              title: "Supportive Reactions",
              desc: "No likes, no pressure. Just real support: ❤️ Support, 💪 Stay Strong, 🤝 I Relate. Meaningful conversations that help you connect with others who understand the journey.",
              img: "https://picsum.photos/seed/support-v2/800/600",
              reverse: true
            },
            {
              num: "03",
              title: "Track Your Progress",
              desc: "Keep track of days without alcohol and your personal journey. No pressure. Just awareness. Track your progress at your own pace with a simple, clean interface.",
              img: "https://picsum.photos/seed/progress-v2/800/600",
              reverse: false
            }
          ].map((feature, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              className={cn(
                "flex flex-col lg:flex-row items-center gap-20",
                feature.reverse && "lg:flex-row-reverse"
              )}
            >
              <div className="lg:w-1/2 space-y-8">
                <span className="text-brand-primary font-bold tracking-widest uppercase text-xs">Feature {feature.num}</span>
                <h2 className="text-5xl md:text-6xl font-bold text-brand-dark leading-tight">
                  {feature.title.split(' ').slice(0, -1).join(' ')} <span className="text-gradient">{feature.title.split(' ').pop()}</span>
                </h2>
                <p className="text-xl text-gray-600 leading-relaxed font-medium">
                  {feature.desc}
                </p>
              </div>
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="lg:w-1/2"
              >
                <img 
                  src={feature.img} 
                  alt={feature.title} 
                  className="rounded-[40px] shadow-2xl"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* What You Can Talk About */}
      <section className="py-32 bg-brand-bg">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-5xl font-bold text-brand-dark mb-6">What you can talk about</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto font-medium">Resetly is a place for all parts of your journey. No matter what's on your mind, you're welcome here.</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              "Alcohol habits and urges",
              "Emotional struggles (stress, anxiety, loneliness)",
              "Daily life challenges",
              "Workplace stress and burnout",
              "Personal habits you want to change",
              "Or anything on your mind"
            ].map((topic, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="bg-white p-8 rounded-3xl border border-brand-border shadow-sm hover:shadow-md transition-shadow flex items-center space-x-4"
              >
                <div className="w-3 h-3 bg-brand-primary rounded-full" />
                <span className="text-lg font-bold text-brand-dark">{topic}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Safe Space */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row items-center gap-20">
          <div className="lg:w-1/2 space-y-8">
            <h2 className="text-5xl font-bold text-brand-dark leading-tight">Built for honesty. <br/><span className="text-gradient">Designed for safety.</span></h2>
            <p className="text-xl text-gray-600 leading-relaxed font-medium">
              Resetly is not about judgment or perfection. It’s about giving people a place where they can be real.
            </p>
            <ul className="space-y-4">
              {[
                "No promotion of harmful behavior",
                "Respectful and supportive community",
                "Anonymous-first design",
                "Moderated for safety"
              ].map((item, i) => (
                <li key={i} className="flex items-center space-x-3 text-gray-700 font-bold">
                  <CheckCircle2 className="w-6 h-6 text-brand-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:w-1/2">
            <div className="bg-brand-bg p-12 rounded-[40px] border border-brand-border space-y-8 italic">
              <p className="text-3xl font-medium text-brand-dark leading-relaxed">
                "Sometimes you don’t want advice. Sometimes you don’t want solutions. You just want to say: <br/><br/>
                <span className="text-brand-primary">‘I’m trying.’</span> <br/>
                <span className="text-brand-primary">‘I’m struggling.’</span> <br/>
                <span className="text-brand-primary">‘I don’t feel okay today.’</span> <br/><br/>
                Resetly is that space."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About Resetly */}
      <section className="py-32 bg-brand-dark text-white overflow-hidden relative">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-12 relative z-10">
          <h2 className="text-5xl font-bold">Why Resetly exists</h2>
          <div className="space-y-6 text-xl text-brand-secondary leading-relaxed font-medium">
            <p>Resetly was created for people who don’t always have the right words — but still need a place to express them.</p>
            <p>In a world full of noise, expectations, and judgment, we wanted to build something simple:</p>
            <p className="text-3xl text-white font-bold">A space where you can be honest.</p>
            <p>No labels. No pressure. Just you.</p>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-32 bg-white">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-10">
          <h2 className="text-6xl font-bold text-brand-dark tracking-tighter">Start where you are.</h2>
          <p className="text-2xl text-gray-600 font-medium">You don’t need a plan. You don’t need answers. Just take the first step.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-4">
            <Link to="/login" className="btn-primary text-xl px-12 py-5 w-full sm:w-auto">
              Join Resetly
            </Link>
            <Link to="/login" className="btn-secondary text-xl px-12 py-5 w-full sm:w-auto">
              Share Your First Thought
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-brand-dark text-white py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-20">
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <Logo className="w-10 h-10" />
                <span className="text-2xl font-bold tracking-tight">Resetly</span>
              </div>
              <p className="text-brand-secondary max-w-xs font-medium">A safe space to talk about your habits — honestly. Start again. No judgment.</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-12">
              <div className="space-y-4">
                <h4 className="text-xs font-bold tracking-widest uppercase text-brand-primary">Platform</h4>
                <ul className="space-y-2 text-sm text-brand-secondary/80 font-medium">
                  <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
                  <li><Link to="/guidelines" className="hover:text-white transition-colors">Guidelines</Link></li>
                  <li><Link to="/login" className="hover:text-white transition-colors">Join Community</Link></li>
                </ul>
              </div>
              <div className="space-y-4">
                <h4 className="text-xs font-bold tracking-widest uppercase text-brand-primary">Support</h4>
                <ul className="space-y-2 text-sm text-brand-secondary/80 font-medium">
                  <li><Link to="/help" className="hover:text-white transition-colors">Help Center</Link></li>
                  <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                  <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="border-t border-white/10 pt-10 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-sm text-brand-secondary font-medium italic flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-brand-primary" />
              <span>You’re not alone. Take it one day at a time.</span>
            </p>
            <p className="text-sm text-brand-secondary/60 font-medium">© 2026 Resetly. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
