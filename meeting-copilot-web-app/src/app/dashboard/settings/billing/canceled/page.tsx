export default function BillingCanceledPage() {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center px-4 py-16">
      <div className="max-w-md text-center space-y-4">
        <h1 className="text-2xl font-display font-semibold text-gray-900">
          Checkout Canceled
        </h1>
        <p className="text-gray-600 font-sans">
          Your billing update was canceled before completion. You can retry the upgrade or
          continue using your existing plan.
        </p>
      </div>
    </div>
  );
}