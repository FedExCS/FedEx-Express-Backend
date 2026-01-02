import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { useShipments } from "@/hooks/use-shipments";
import { useUser } from "@/hooks/use-auth";
import { Plus, Package, Truck, ArrowRight, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: user, isLoading: isUserLoading } = useUser();
  const { data: shipments, isLoading: isShipmentsLoading } = useShipments();
  const [, setLocation] = useLocation();

  if (isUserLoading) return null;
  if (!user) {
    setLocation("/login");
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Dashboard</h1>
            <p className="text-gray-500 mt-1">Manage your shipments and track deliveries.</p>
          </div>
          <Link href="/create-shipment">
            <Button size="lg" className="shadow-lg shadow-primary/20">
              <Plus className="w-5 h-5 mr-2" />
              Create New Shipment
            </Button>
          </Link>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <StatCard 
            label="Total Shipments" 
            value={shipments?.length || 0} 
            icon={<Package className="w-6 h-6 text-primary" />} 
          />
          <StatCard 
            label="In Transit" 
            value={shipments?.filter(s => s.status === 'in_transit').length || 0} 
            icon={<Truck className="w-6 h-6 text-secondary" />} 
          />
          <StatCard 
            label="Delivered" 
            value={shipments?.filter(s => s.status === 'delivered').length || 0} 
            icon={<div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold text-xs">✓</div>} 
          />
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <h2 className="font-bold text-lg text-foreground">Recent Shipments</h2>
            <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
              View All
            </Button>
          </div>

          {isShipmentsLoading ? (
            <div className="p-12 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : shipments && shipments.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {shipments.map((shipment) => (
                <div key={shipment.id} className="p-6 hover:bg-gray-50 transition-colors group">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                        <Package className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono font-bold text-lg text-foreground">
                            {shipment.trackingNumber}
                          </span>
                          <span className={`
                            px-2 py-0.5 rounded text-xs font-bold uppercase
                            ${shipment.status === 'delivered' ? 'bg-green-100 text-green-700' : 
                              shipment.status === 'in_transit' ? 'bg-blue-100 text-blue-700' : 
                              'bg-yellow-100 text-yellow-700'}
                          `}>
                            {shipment.status.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500">
                          {shipment.origin} <span className="text-gray-300 mx-1">→</span> {shipment.destination}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                      <div className="text-right">
                        <p className="text-xs text-gray-400 uppercase font-bold">Date</p>
                        <p className="text-sm font-medium">
                          {new Date(shipment.createdAt || '').toLocaleDateString()}
                        </p>
                      </div>
                      <Link href={`/tracking/${shipment.trackingNumber}`}>
                        <Button variant="outline" size="sm" className="group-hover:border-primary group-hover:text-primary">
                          Track <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">No shipments yet</h3>
              <p className="text-gray-500 mb-6 max-w-sm mx-auto">Create your first shipment to start tracking your packages worldwide.</p>
              <Link href="/create-shipment">
                <Button>Create Shipment</Button>
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string, value: number, icon: React.ReactNode }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
      <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center">
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className="text-3xl font-display font-bold text-foreground">{value}</p>
      </div>
    </div>
  );
}
