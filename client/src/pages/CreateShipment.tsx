import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { useServices } from "@/hooks/use-services";
import { useCreateShipment } from "@/hooks/use-shipments";
import { useLocation } from "wouter";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, ArrowRight, Package, MapPin, Scale, DollarSign, Check } from "lucide-react";

// Step schemas
const step1Schema = z.object({
  origin: z.string().min(2, "Origin is required"),
  destination: z.string().min(2, "Destination is required"),
  weight: z.coerce.number().min(1, "Weight must be at least 1g"),
});

const step2Schema = z.object({
  serviceId: z.number().min(1, "Please select a service"),
});

type FormData = z.infer<typeof step1Schema> & z.infer<typeof step2Schema>;

export default function CreateShipment() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<FormData>>({});
  
  const { data: services } = useServices();
  const createMutation = useCreateShipment();

  const handleStep1Submit = (data: z.infer<typeof step1Schema>) => {
    setFormData(prev => ({ ...prev, ...data }));
    setStep(2);
  };

  const handleStep2Submit = (data: z.infer<typeof step2Schema>) => {
    setFormData(prev => ({ ...prev, ...data }));
    setStep(3); // Payment step
  };

  const handlePayment = async () => {
    if (!formData.origin || !formData.destination || !formData.weight || !formData.serviceId) return;

    const selectedService = services?.find(s => s.id === formData.serviceId);
    if (!selectedService) return;

    // Calculate price
    const price = selectedService.basePrice + (Number(selectedService.priceMultiplier) * formData.weight);

    try {
      await createMutation.mutateAsync({
        origin: formData.origin,
        destination: formData.destination,
        weight: formData.weight,
        serviceId: formData.serviceId,
        price,
        status: "pending",
        paymentStatus: "paid", // Simulated payment success
      });
      setStep(4); // Success step
    } catch (error) {
      console.error("Failed to create shipment:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
        {/* Progress Bar */}
        <div className="mb-12">
          <div className="flex justify-between mb-4">
            <span className={`text-sm font-bold ${step >= 1 ? 'text-primary' : 'text-gray-400'}`}>Details</span>
            <span className={`text-sm font-bold ${step >= 2 ? 'text-primary' : 'text-gray-400'}`}>Service</span>
            <span className={`text-sm font-bold ${step >= 3 ? 'text-primary' : 'text-gray-400'}`}>Payment</span>
            <span className={`text-sm font-bold ${step >= 4 ? 'text-primary' : 'text-gray-400'}`}>Done</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-primary"
              initial={{ width: "0%" }}
              animate={{ width: `${(step / 4) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-8">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <Step1Form 
                  defaultValues={formData as any} 
                  onSubmit={handleStep1Submit} 
                />
              )}
              {step === 2 && (
                <Step2Form 
                  services={services || []} 
                  weight={formData.weight || 0}
                  onSubmit={handleStep2Submit} 
                  onBack={() => setStep(1)}
                />
              )}
              {step === 3 && (
                <Step3Payment 
                  formData={formData as FormData}
                  services={services || []}
                  onPay={handlePayment}
                  isProcessing={createMutation.isPending}
                  onBack={() => setStep(2)}
                />
              )}
              {step === 4 && (
                <Step4Success 
                  trackingNumber={createMutation.data?.trackingNumber || ""} 
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}

function Step1Form({ defaultValues, onSubmit }: { defaultValues: any, onSubmit: (data: any) => void }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(step1Schema),
    defaultValues
  });

  return (
    <motion.form 
      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
      onSubmit={handleSubmit(onSubmit)} className="space-y-6"
    >
      <h2 className="text-2xl font-bold font-display text-foreground mb-6">Shipment Details</h2>
      
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700">Origin Address</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input 
              {...register("origin")}
              className="w-full pl-10 px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
              placeholder="e.g. 123 Main St, New York"
            />
          </div>
          {errors.origin && <p className="text-red-500 text-sm">{errors.origin.message as string}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700">Destination Address</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input 
              {...register("destination")}
              className="w-full pl-10 px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
              placeholder="e.g. 456 Elm St, Los Angeles"
            />
          </div>
          {errors.destination && <p className="text-red-500 text-sm">{errors.destination.message as string}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-gray-700">Package Weight (grams)</label>
        <div className="relative">
          <Scale className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input 
            type="number"
            {...register("weight")}
            className="w-full pl-10 px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
            placeholder="e.g. 500"
          />
        </div>
        {errors.weight && <p className="text-red-500 text-sm">{errors.weight.message as string}</p>}
      </div>

      <div className="pt-6">
        <Button type="submit" size="lg" className="w-full font-bold">
          Continue to Service Selection <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
      </div>
    </motion.form>
  );
}

function Step2Form({ services, weight, onSubmit, onBack }: { services: any[], weight: number, onSubmit: (data: any) => void, onBack: () => void }) {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(step2Schema)
  });
  
  const selectedServiceId = watch("serviceId");

  return (
    <motion.form 
      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
      onSubmit={handleSubmit(onSubmit)} className="space-y-6"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold font-display text-foreground">Select Service</h2>
        <Button type="button" variant="ghost" onClick={onBack}>Back</Button>
      </div>

      <div className="grid gap-4">
        {services.map((service) => {
          const price = (service.basePrice + (Number(service.priceMultiplier) * weight)) / 100;
          
          return (
            <label 
              key={service.id}
              className={`
                relative flex items-center p-6 border-2 rounded-xl cursor-pointer transition-all hover:border-primary/50
                ${Number(selectedServiceId) === service.id ? 'border-primary bg-primary/5' : 'border-gray-100'}
              `}
            >
              <input 
                type="radio" 
                value={service.id} 
                {...register("serviceId", { valueAsNumber: true })}
                className="sr-only" 
              />
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <h3 className="font-bold text-lg text-foreground">{service.name}</h3>
                  <span className="font-bold text-xl text-primary">${price.toFixed(2)}</span>
                </div>
                <p className="text-gray-500 text-sm">{service.description}</p>
                <div className="flex items-center gap-2 mt-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  <Package className="w-4 h-4" /> {service.estimatedDays} Days Estimated
                </div>
              </div>
              {Number(selectedServiceId) === service.id && (
                <div className="absolute top-4 right-4 w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white">
                  <Check className="w-4 h-4" />
                </div>
              )}
            </label>
          );
        })}
      </div>
      {errors.serviceId && <p className="text-red-500 text-sm">{errors.serviceId.message as string}</p>}

      <div className="pt-6">
        <Button type="submit" size="lg" className="w-full font-bold" disabled={!selectedServiceId}>
          Continue to Payment <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
      </div>
    </motion.form>
  );
}

function Step3Payment({ formData, services, onPay, isProcessing, onBack }: { formData: FormData, services: any[], onPay: () => void, isProcessing: boolean, onBack: () => void }) {
  const service = services.find(s => s.id === formData.serviceId);
  const price = service ? (service.basePrice + (Number(service.priceMultiplier) * formData.weight)) / 100 : 0;

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold font-display text-foreground">Review & Pay</h2>
        <Button type="button" variant="ghost" onClick={onBack}>Back</Button>
      </div>

      <div className="bg-gray-50 rounded-xl p-6 space-y-4">
        <div className="flex justify-between border-b border-gray-200 pb-4">
          <span className="text-gray-500">Service</span>
          <span className="font-bold text-foreground">{service?.name}</span>
        </div>
        <div className="flex justify-between border-b border-gray-200 pb-4">
          <span className="text-gray-500">From</span>
          <span className="font-medium text-foreground text-right max-w-[200px]">{formData.origin}</span>
        </div>
        <div className="flex justify-between border-b border-gray-200 pb-4">
          <span className="text-gray-500">To</span>
          <span className="font-medium text-foreground text-right max-w-[200px]">{formData.destination}</span>
        </div>
        <div className="flex justify-between items-center pt-2">
          <span className="text-lg font-bold text-foreground">Total</span>
          <span className="text-2xl font-bold text-primary">${price.toFixed(2)}</span>
        </div>
      </div>

      <div className="pt-6 space-y-4">
        {/* Mock Payment Element */}
        <div className="p-4 border border-gray-200 rounded-xl flex items-center gap-3">
          <div className="w-8 h-5 bg-gray-200 rounded"></div>
          <span className="text-gray-500 text-sm">•••• •••• •••• 4242</span>
        </div>

        <Button onClick={onPay} size="lg" className="w-full font-bold" disabled={isProcessing}>
          {isProcessing ? "Processing..." : `Pay $${price.toFixed(2)}`}
        </Button>
        <p className="text-center text-xs text-gray-400">
          This is a demo. No real payment will be processed.
        </p>
      </div>
    </motion.div>
  );
}

function Step4Success({ trackingNumber }: { trackingNumber: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
      className="text-center py-12"
    >
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <Check className="w-10 h-10 text-green-600" />
      </div>
      <h2 className="text-3xl font-bold font-display text-foreground mb-4">Shipment Created!</h2>
      <p className="text-gray-500 mb-8">
        Your package has been registered successfully. Here is your tracking number:
      </p>
      
      <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-6 mb-8 inline-block">
        <p className="text-3xl font-mono font-bold text-primary tracking-wider select-all">
          {trackingNumber}
        </p>
      </div>

      <div className="flex justify-center gap-4">
        <Link href="/dashboard">
          <Button variant="outline">Back to Dashboard</Button>
        </Link>
        <Link href={`/tracking/${trackingNumber}`}>
          <Button>Track Shipment</Button>
        </Link>
      </div>
    </motion.div>
  );
}
