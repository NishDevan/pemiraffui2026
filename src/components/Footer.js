import Image from 'next/image';
import { MapPin, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full bg-[#FBF8EE] border-t border-stone-200/80 py-8 md:py-10 px-5 sm:px-8 md:px-12 text-slate-700 mt-auto font-lato">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8">
        {/* Brand Kiri */}
        <div className="flex items-center gap-3.5 sm:gap-4">
          <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 relative flex-shrink-0">
            <Image
              src="/logo_pemira.png"
              alt="Logo Pemira IKM FF UI"
              fill
              className="object-contain"
            />
          </div>
          <div>
            <h4 className="font-cinzel font-bold text-slate-800 text-base sm:text-lg md:text-xl tracking-wider uppercase">
              Pemilihan Raya
            </h4>
            <p className="font-cinzel text-emerald-900 text-xs sm:text-sm md:text-base font-semibold tracking-widest">
              IKM FF UI 2026
            </p>
          </div>
        </div>

        {/* Informasi Kontak & Lokasi Kanan */}
        <div className="flex flex-col gap-2.5 text-slate-600 text-xs sm:text-sm md:text-base">
          <div className="flex items-start sm:items-center gap-2.5">
            <MapPin size={18} className="text-emerald-800 flex-shrink-0 mt-0.5 sm:mt-0" />
            <span>Ruang BPM FF UI, Gedung C, Lt. 4, Rumpun Ilmu Kesehatan, Universitas Indonesia</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Mail size={18} className="text-emerald-800 flex-shrink-0" />
            <a href="mailto:pemilihanrayaffui@gmail.com" className="hover:underline">
              pemilihanrayaffui@gmail.com
            </a>
          </div>
          <div className="flex items-center gap-2.5">
            {/* SVG Instagram Vektor Asli */}
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-emerald-800 flex-shrink-0"
            >
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
            <a
              href="https://instagram.com/pemiraikmffui"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline font-medium"
            >
              @pemiraikmffui
            </a>
          </div>
        </div>
      </div>

      <div className="font-bold max-w-7xl mx-auto text-center border-t border-stone-200/70 mt-6 pt-4 text-xs sm:text-sm text-stone-500 font-cinzel tracking-wider">
        © 2026 Pemilihan Raya IKM FF UI.
      </div>
    </footer>
  );
}