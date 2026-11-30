import { PricingTable } from "@clerk/nextjs";

export default function PricingPage() {
  return (
    <div className="min-h-[70vh] mx-6 my-16">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-3xl font-semibold text-slate-800 mb-2">Choose Your Plan</h1>
        <p className="text-slate-500 mb-8">Upgrade to unlock more features.</p>
      </div>
      <div className="max-w-4xl mx-auto">
        <PricingTable />
      </div>
    </div>
  );
}
