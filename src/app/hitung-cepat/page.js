'use client';

import { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';

export default function HitungCepatPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);

  // Fungsi memuat data jumlah suara masuk dari endpoint /api/results
  async function fetchResults() {
    try {
      setRefreshing(true);
      const res = await fetch('/api/results');
      if (res.status === 401 || res.status === 403) {
        setAccessDenied(true);
        setData(null);
        return;
      }

      const json = await res.json();
      if (json.success) {
        setAccessDenied(false);
        setData(json);
      }
    } catch (err) {
      console.error('Fetch Results Error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    const initialFetch = setTimeout(fetchResults, 0);

    // Auto-refresh setiap 20 detik agar angka tally selalu terkini
    const interval = setInterval(fetchResults, 20000);
    return () => {
      clearTimeout(initialFetch);
      clearInterval(interval);
    };
  }, []);

  const totalVoted = data?.turnout?.totalVoted || 0;

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center gap-12 md:gap-16 py-8 md:py-12 px-4 sm:px-6 text-white overflow-x-hidden">
      {/* 1. HEADER SECTION */}
      <section className="flex flex-col items-center text-center gap-5 md:gap-6 max-w-3xl animate-fadeIn">
        <h1 className="font-cinzel text-3xl sm:text-5xl md:text-7xl font-bold tracking-wider text-white drop-shadow-sm">
          HITUNG CEPAT
        </h1>
        <div className="flex flex-col gap-3 font-lato text-xs sm:text-sm md:text-base text-stone-100/90 leading-relaxed font-light text-justify md:text-center">
          <p>
            Pantau jumlah partisipasi pemilih PEMIRA IKM FF UI 2026 secara langsung (*real-time*).
            Angka di bawah ini menunjukkan total surat suara sah yang telah masuk ke dalam bilik suara.
          </p>
        </div>

        {accessDenied ? (
          <p className="font-lato text-sm text-amber-100">
            Data hasil dan partisipasi hanya dapat dilihat oleh admin.
          </p>
        ) : (
          <button
            onClick={fetchResults}
            disabled={refreshing}
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-stone-200 text-xs font-lato px-5 py-2.5 rounded-full transition-all border border-white/20 hover:scale-105"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            {refreshing ? 'Memperbarui...' : 'Perbarui Data Suara'}
          </button>
        )}
      </section>

      {/* 2. TALLY COUNTER SUARA MASUK */}
      <section className="flex flex-col items-center text-center gap-6 md:gap-8 w-full pb-16 animate-fadeIn">
        <div className="flex flex-col gap-2 max-w-2xl">
          <h2 className="font-baskerville italic text-3xl sm:text-4xl md:text-5xl font-bold text-white drop-shadow-sm">
            Suara Masuk
          </h2>
        </div>

        {/* LINGKARAN TALLY COUNTER */}
        {accessDenied ? (
          <p className="font-lato text-sm text-stone-200">
            Silakan login menggunakan akun admin untuk melihat hitung cepat.
          </p>
        ) : (
        <div className="relative flex items-center justify-center p-4">
          <div className="w-60 h-60 sm:w-72 sm:h-72 md:w-80 md:h-80 rounded-full bg-[#185343] border-4 border-[#277561] flex items-center justify-center shadow-2xl p-5 sm:p-6 transition-all duration-500">
            {/* Bagian Tengah Counter */}
            <div className="w-full h-full rounded-full bg-[#49666E] border-4 border-white/20 flex flex-col items-center justify-center shadow-inner p-4 text-center">
              <span className="font-cinzel text-5xl sm:text-6xl md:text-7xl font-bold text-white tracking-wider drop-shadow-md">
                {loading ? '...' : totalVoted}
              </span>
              <span className="font-lato text-xs sm:text-sm text-stone-200 mt-2 uppercase tracking-widest font-semibold">
                Suara Masuk
              </span>
            </div>
          </div>
        </div>
        )}
      </section>
    </div>
  );
}