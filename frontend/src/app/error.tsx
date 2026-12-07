'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[Notiq-Kids UI Error Boundary]', error);
  }, [error]);

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12 bg-amber-50/40">
      <div className="max-w-md w-full bg-white rounded-3xl border border-rose-200 shadow-xl p-7 text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display font-black text-xl text-slate-900">
            Kutilmagan texnik xatolik yuz berdi
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Sahifani qayta yuklab ko‘ring yoki bosh sahifaga qaytib mashg‘ulotni davom ettiring.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={reset}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Qayta urinish</span>
          </button>
          <Link
            href="/uz"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Bosh sahifa</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
