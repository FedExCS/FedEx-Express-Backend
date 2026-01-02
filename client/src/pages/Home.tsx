import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { Search, Globe, ShieldCheck, Clock, ArrowRight, Package } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

export default function Home() {
  const [, setLocation] = useLocation();
  const [trackingNumber, setTrackingNumber] = useState("");

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackingNumber.trim()) {
      setLocation(`/tracking/${trackingNumber}`);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-32 pb-20 lg:pt-48 lg:pb-32 relative overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-[400px] h-[400px] bg-secondary/5 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-5xl lg:text-7xl font-display font-extrabold tracking-tight text-foreground leading-[1.1]">
                Ship with <br />
                <span className="text-primary">Confidence</span>
              </h1>
              <p className="mt-6 text-xl text-gray-500 max-w-lg leading-relaxed">
                Instant quotes, real-time tracking, and simple API-driven automation. Your packages, delivered faster than ever.
              </p>
              
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <Link href="/register">
                  <Button size="lg" className="font-bold text-lg px-8">
                    Get a Quote
                  </Button>
                </Link>
                <Link href="/tracking">
                  <Button size="lg" variant="outline" className="font-bold text-lg px-8">
                    Track Shipment
                  </Button>
                </Link>
              </div>

              {/* Quick Track Widget */}
              <div className="mt-12 bg-white rounded-2xl p-2 shadow-xl shadow-gray-200/50 border border-gray-100 max-w-md">
                <form onSubmit={handleTrack} className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Enter tracking number..."
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border-transparent focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all font-medium"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                    />
                  </div>
                  <Button type="submit" className="rounded-xl px-6">
                    Track
                  </Button>
                </form>
              </div>
            </motion.div>

            {/* Hero Image / Illustration */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              {/* Using Unsplash for hero image - logistics/shipping theme */}
              {/* shipping container cargo ship port logistics */}
              <div className="rounded-3xl overflow-hidden shadow-2xl relative aspect-[4/3] group">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                <img 
                  src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=2070&auto=format&fit=crop" 
                  alt="Global Logistics" 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute bottom-8 left-8 z-20 text-white">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-secondary text-white px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider">Live Status</span>
                  </div>
                  <p className="font-mono text-sm opacity-90">In Transit • Shanghai → Los Angeles</p>
                </div>
              </div>
              
              {/* Floating Stat Card */}
              <motion.div 
                className="absolute -bottom-8 -left-8 bg-white p-6 rounded-2xl shadow-xl border border-gray-100 max-w-xs z-30"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-green-100 rounded-full text-green-600">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold font-display text-foreground">99.9%</p>
                    <p className="text-sm text-gray-500 font-medium">On-time Delivery Rate</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-gray-50" id="services">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-base font-bold text-secondary uppercase tracking-wide">Why Choose FedExpress?</h2>
            <p className="mt-2 text-3xl font-display font-bold text-foreground sm:text-4xl">
              Global logistics for the modern world
            </p>
            <p className="mt-4 text-xl text-gray-500">
              We combine cutting-edge technology with reliable logistics to deliver your packages safely and on time.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Clock className="w-8 h-8 text-primary" />}
              title="Express Shipping"
              description="Domestic and international next-day delivery where available, with automated pickup and routing."
            />
            <FeatureCard 
              icon={<Globe className="w-8 h-8 text-secondary" />}
              title="Global Network"
              description="Ship to over 220 countries and territories with our extensive worldwide logistics network."
            />
            <FeatureCard 
              icon={<ShieldCheck className="w-8 h-8 text-primary" />}
              title="Secure & Reliable"
              description="End-to-end encryption, package insurance, and 24/7 support for all your shipments."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0 100 C 20 0 50 0 100 100 Z" fill="white" />
          </svg>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h2 className="text-3xl font-display font-bold text-white sm:text-4xl mb-6">
            Ready to start shipping?
          </h2>
          <p className="text-primary-foreground/80 text-xl max-w-2xl mx-auto mb-10">
            Create an account to start shipping packages worldwide. Enjoy real-time tracking, competitive rates, and a dashboard to manage all your shipments.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="bg-white text-primary hover:bg-gray-100 font-bold px-8">
                Create Free Account
              </Button>
            </Link>
            <Link href="/services">
              <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10 font-bold">
                View Services
              </Button>
            </Link>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <Package className="w-6 h-6 text-primary" />
            <span className="text-white font-display font-bold text-xl">Fed<span className="text-secondary">Express</span></span>
          </div>
          <div className="text-sm">
            &copy; {new Date().getFullYear()} FedExpress Logistics. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <div className="mb-6 bg-gray-50 w-16 h-16 rounded-2xl flex items-center justify-center">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-foreground mb-3">{title}</h3>
      <p className="text-gray-500 leading-relaxed">
        {description}
      </p>
      <div className="mt-6">
        <Link href="/register" className="inline-flex items-center text-primary font-semibold hover:text-secondary transition-colors">
          Learn more <ArrowRight className="w-4 h-4 ml-1" />
        </Link>
      </div>
    </div>
  );
}
