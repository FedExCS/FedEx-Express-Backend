import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { useTrackShipment } from "@/hooks/use-shipments";
import { useRoute } from "wouter";
import { Search, MapPin, Package, Truck, CheckCircle, Clock } from "lucide-react";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function Tracking() {
  const [match, params] = useRoute("/tracking/:number");
  const initialNumber = match && params.number ? params.number : "";
  const [trackingNumber, setTrackingNumber] = useState(initialNumber);
  
  // Refetch when tracking number changes in URL or input
  const { data: shipment, isLoading, error, refetch } = useTrackShipment(trackingNumber);

  useEffect(() => {
    if (initialNumber) {
      setTrackingNumber(initialNumber);
    }
  }, [initialNumber]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    refetch();
  };

  const getStatusStep = (status: string) => {
    switch (status) {
      case 'pending': return 1;
      case 'in_transit': return 2;
      case 'delivered': return 3;
      default: return 0;
    }
  };

  const currentStep = shipment ? getStatusStep(shipment.status) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-3xl mx-auto px-4 pt-32 pb-20">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-display font-bold text-foreground mb-4">Track your shipment</h1>
          <p className="text-gray-500">Enter your tracking number to get real-time updates.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 mb-8">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Tracking Number (e.g. TRK-12345678)"
                className="w-full pl-12 pr-4 py-4 rounded-xl bg-gray-50 border-2 border-transparent focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-mono text-lg"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
              />
            </div>
            <Button type="submit" size="lg" className="h-auto py-4 text-lg font-bold">
              Track Package
            </Button>
          </form>

          {isLoading && (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-500">Locating your package...</p>
            </div>
          )}

          {error && (
            <div className="text-center py-12 bg-red-50 rounded-xl border border-red-100">
              <p className="text-red-600 font-medium">Shipment not found. Please check your tracking number.</p>
            </div>
          )}

          {shipment && !isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gray-100 pb-6 mb-8 gap-4">
                <div>
                  <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold">Tracking Number</p>
                  <p className="text-2xl font-mono font-bold text-primary">{shipment.trackingNumber}</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full font-bold text-sm">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  {shipment.status.replace('_', ' ').toUpperCase()}
                </div>
              </div>

              {/* Progress Tracker */}
              <div className="relative mb-12 px-4">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-100 rounded-full -z-10" />
                <div 
                  className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary rounded-full -z-10 transition-all duration-1000 ease-out"
                  style={{ width: `${((currentStep - 1) / 2) * 100}%` }}
                />
                
                <div className="flex justify-between">
                  <StatusPoint 
                    icon={Package} 
                    label="Processing" 
                    active={currentStep >= 1} 
                    completed={currentStep > 1}
                  />
                  <StatusPoint 
                    icon={Truck} 
                    label="In Transit" 
                    active={currentStep >= 2} 
                    completed={currentStep > 2}
                  />
                  <StatusPoint 
                    icon={CheckCircle} 
                    label="Delivered" 
                    active={currentStep >= 3} 
                    completed={currentStep > 3}
                  />
                </div>
              </div>

              {/* Details Grid */}
              <div className="grid md:grid-cols-2 gap-8 bg-gray-50 rounded-xl p-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      <div className="w-2 h-2 rounded-full bg-primary mb-1 ml-1.5" />
                      <div className="w-0.5 h-12 bg-gray-200 ml-2" />
                      <div className="w-2 h-2 rounded-full bg-secondary ml-1.5 mt-1" />
                    </div>
                    <div className="flex-1 space-y-8">
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-bold">From</p>
                        <p className="font-semibold text-lg">{shipment.origin}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-bold">To</p>
                        <p className="font-semibold text-lg">{shipment.destination}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 md:border-l md:border-gray-200 md:pl-8">
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold mb-1">Estimated Delivery</p>
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-secondary" />
                      <p className="font-semibold text-lg">
                        {new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-bold">Weight</p>
                      <p className="font-medium">{(shipment.weight / 1000).toFixed(2)} kg</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-bold">Service</p>
                      <p className="font-medium">Express</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusPoint({ icon: Icon, label, active, completed }: { icon: any, label: string, active: boolean, completed: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 bg-white px-2">
      <div className={`
        w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500
        ${completed ? 'bg-primary border-primary text-white' : active ? 'bg-white border-primary text-primary shadow-lg shadow-primary/30 scale-110' : 'bg-white border-gray-200 text-gray-300'}
      `}>
        <Icon className="w-5 h-5" />
      </div>
      <span className={`text-sm font-bold ${active || completed ? 'text-primary' : 'text-gray-400'}`}>{label}</span>
    </div>
  );
}
