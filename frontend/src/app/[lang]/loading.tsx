export default function LocalizedLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-amber-50/40 px-4">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 animate-pulse shadow-md" />
        <p className="font-display font-bold text-sm text-amber-800">
          Notiq-Kids...
        </p>
      </div>
    </div>
  );
}
