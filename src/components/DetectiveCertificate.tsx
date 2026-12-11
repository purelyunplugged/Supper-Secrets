import React, { useState } from 'react';
import { Printer, Users, UserCheck } from 'lucide-react';

interface DetectiveCertificateProps {
  investigatorNames: string[];
  onChangeName: (index: number, name: string) => void;
}

function TopBookScrollwork() {
  return (
    <svg
      viewBox="0 0 280 56"
      className="w-56 sm:w-64 h-auto mx-auto mb-1"
      fill="none"
      aria-hidden="true"
    >
      {/* Left gold acanthus flourish */}
      <path
        d="M8 38C28 38 42 26 56 26C66 26 70 34 62 38C56 41 49 36 53 31M72 34C82 34 90 25 102 25C108 25 112 29 109 34"
        stroke="#8C672A"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M28 35C36 27 46 21 60 20M76 31C84 22 96 17 110 19"
        stroke="#A9823C"
        strokeWidth="0.95"
        strokeLinecap="round"
      />
      {/* Open engraved book */}
      <path
        d="M140 16C131 11 118 11 110 15V41C118 37 131 37 140 43C149 37 162 37 170 41V15C162 11 149 11 140 16Z"
        fill="#FBF3E1"
        stroke="#4A331C"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M140 16V43" stroke="#4A331C" strokeWidth="1.2" />
      <path
        d="M115 21C122 19 130 19 136 22M115 27C122 25 130 25 136 28M115 33C122 31 130 31 136 34"
        stroke="#7D5D31"
        strokeWidth="0.85"
        strokeLinecap="round"
      />
      <path
        d="M165 21C158 19 150 19 144 22M165 27C158 25 150 25 144 28M165 33C158 31 150 31 144 34"
        stroke="#7D5D31"
        strokeWidth="0.85"
        strokeLinecap="round"
      />
      {/* Right gold acanthus flourish */}
      <path
        d="M272 38C252 38 238 26 224 26C214 26 210 34 218 38C224 41 231 36 227 31M208 34C198 34 190 25 178 25C172 25 168 29 171 34"
        stroke="#8C672A"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M252 35C244 27 234 21 220 20M204 31C196 22 184 17 170 19"
        stroke="#A9823C"
        strokeWidth="0.95"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CenterKeyDivider() {
  return (
    <div className="flex items-center justify-center gap-3 my-3 max-w-md mx-auto" aria-hidden="true">
      <svg viewBox="0 0 320 24" className="w-72 sm:w-80 h-auto" fill="none">
        <path d="M8 12H132" stroke="#8C672A" strokeWidth="1.15" />
        <path d="M188 12H312" stroke="#8C672A" strokeWidth="1.15" />
        <path d="M8 12L14 9L20 12L14 15L8 12Z" fill="#8C672A" />
        <path d="M312 12L306 9L300 12L306 15L312 12Z" fill="#8C672A" />
        {/* Ornate Skeleton Key Centerpiece */}
        <circle cx="146" cy="12" r="5.5" stroke="#6E4E1F" strokeWidth="1.35" fill="#F4E5C6" />
        <circle cx="146" cy="12" r="2.1" stroke="#8C672A" strokeWidth="0.9" />
        <path
          d="M151.5 12H180M170 12V17M174 12V16M178 12V17.5"
          stroke="#6E4E1F"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function RoseBotanicalCluster({ mirror = false }: { mirror?: boolean }) {
  return (
    <svg
      viewBox="0 0 150 150"
      className={`pointer-events-none w-24 h-24 sm:w-36 sm:h-36 ${
        mirror ? 'scale-[-1]' : ''
      }`}
      fill="none"
      aria-hidden="true"
    >
      {/* Leaves & botanical stems */}
      <path
        d="M12 110C22 86 42 72 68 62M26 30C44 40 62 42 88 28M56 128C66 106 72 86 78 66"
        stroke="#273D2B"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M28 92C14 84 10 68 20 58C34 62 38 78 28 92Z"
        fill="#2C4A32"
        stroke="#1C2E1F"
        strokeWidth="1"
      />
      <path
        d="M84 26C96 14 114 16 122 28C108 38 92 38 84 26Z"
        fill="#325438"
        stroke="#1C2E1F"
        strokeWidth="1"
      />
      <path
        d="M72 86C88 86 102 98 98 112C82 112 70 100 72 86Z"
        fill="#28422E"
        stroke="#1C2E1F"
        strokeWidth="1"
      />
      <path
        d="M42 126C32 114 34 98 48 92C56 104 54 118 42 126Z"
        fill="#3A5B3E"
        stroke="#1C2E1F"
        strokeWidth="1"
      />
      {/* Deep Crimson Rose */}
      <circle cx="48" cy="48" r="27" fill="#681018" />
      <path
        d="M48 22C34 22 22 33 22 48C22 62 34 74 48 74C63 74 74 62 74 48C74 33 63 22 48 22Z"
        fill="#841822"
        stroke="#47090F"
        strokeWidth="1"
      />
      <path
        d="M32 39C35 28 52 24 62 34C70 43 66 59 55 64C42 70 28 60 32 39Z"
        fill="#9B212C"
        stroke="#520D14"
        strokeWidth="0.9"
      />
      <path
        d="M39 43C42 35 53 34 58 41C63 48 58 57 49 59C40 60 35 51 39 43Z"
        fill="#B52B37"
        stroke="#5E1018"
        strokeWidth="0.85"
      />
      <path
        d="M45 45C46 41 51 41 53 45C55 48 52 52 48 52C44 52 43 48 45 45Z"
        fill="#72121A"
      />
      {/* Cream Blossom Accents */}
      <g transform="translate(82 40)">
        <circle cx="0" cy="-7" r="5" fill="#F5E9D3" stroke="#9C7F54" strokeWidth="0.7" />
        <circle cx="7" cy="-2" r="5" fill="#F5E9D3" stroke="#9C7F54" strokeWidth="0.7" />
        <circle cx="4" cy="6" r="5" fill="#F5E9D3" stroke="#9C7F54" strokeWidth="0.7" />
        <circle cx="-4" cy="6" r="5" fill="#F5E9D3" stroke="#9C7F54" strokeWidth="0.7" />
        <circle cx="-7" cy="-2" r="5" fill="#F5E9D3" stroke="#9C7F54" strokeWidth="0.7" />
        <circle cx="0" cy="0" r="3" fill="#B8893A" />
      </g>
      <g transform="translate(18 98)">
        <circle cx="0" cy="-6" r="4.5" fill="#F5E9D3" stroke="#9C7F54" strokeWidth="0.7" />
        <circle cx="6" cy="-1" r="4.5" fill="#F5E9D3" stroke="#9C7F54" strokeWidth="0.7" />
        <circle cx="4" cy="5" r="4.5" fill="#F5E9D3" stroke="#9C7F54" strokeWidth="0.7" />
        <circle cx="-4" cy="5" r="4.5" fill="#F5E9D3" stroke="#9C7F54" strokeWidth="0.7" />
        <circle cx="-6" cy="-1" r="4.5" fill="#F5E9D3" stroke="#9C7F54" strokeWidth="0.7" />
        <circle cx="0" cy="0" r="2.5" fill="#B8893A" />
      </g>
      {/* Crimson Berries */}
      <circle cx="74" cy="22" r="3" fill="#7E161E" />
      <circle cx="80" cy="18" r="2.5" fill="#9E212B" />
      <circle cx="96" cy="58" r="2.8" fill="#7E161E" />
    </svg>
  );
}

function RibbonKeyCorner() {
  return (
    <svg
      viewBox="0 0 130 165"
      className="pointer-events-none w-24 h-28 sm:w-32 sm:h-40"
      fill="none"
      aria-hidden="true"
    >
      {/* Botanical foliage behind ribbon */}
      <path d="M55 18C40 16 28 10 18 4" stroke="#28422E" strokeWidth="1.6" strokeLinecap="round" />
      <path
        d="M36 14C28 24 18 24 14 14C22 8 32 8 36 14Z"
        fill="#2E4C35"
        stroke="#1B2E20"
        strokeWidth="0.9"
      />
      <circle cx="44" cy="28" r="2.8" fill="#7A151D" />
      <circle cx="52" cy="34" r="2.4" fill="#991E28" />
      {/* Crimson Silk Ribbon Tails */}
      <path
        d="M84 32L58 84L68 88L84 44Z"
        fill="#6D1219"
        stroke="#43090E"
        strokeWidth="0.9"
      />
      <path
        d="M94 34L114 88L104 92L88 46Z"
        fill="#7E1720"
        stroke="#43090E"
        strokeWidth="0.9"
      />
      {/* Ribbon Bow Loops */}
      <path
        d="M88 26C70 10 56 18 62 32C68 42 82 34 88 26Z"
        fill="#8E1C25"
        stroke="#4B0B11"
        strokeWidth="1"
      />
      <path
        d="M88 26C106 10 120 18 114 32C108 42 94 34 88 26Z"
        fill="#8E1C25"
        stroke="#4B0B11"
        strokeWidth="1"
      />
      <circle cx="88" cy="27" r="6.5" fill="#6B1017" stroke="#43090E" strokeWidth="1" />
      {/* Hanging Ornate Brass Skeleton Key */}
      <g stroke="#6C4C1C" strokeWidth="1.2">
        <ellipse cx="88" cy="48" rx="11" ry="13" fill="#C89E4C" fillOpacity="0.35" />
        <ellipse cx="88" cy="48" rx="6.5" ry="8" fill="#F2E2C1" />
        <circle cx="88" cy="36" r="3" fill="#D5AE5C" />
        <circle cx="77" cy="48" r="2.5" fill="#D5AE5C" />
        <circle cx="99" cy="48" r="2.5" fill="#D5AE5C" />
        <rect x="85.5" y="61" width="5" height="66" rx="2" fill="#B98E3F" />
        <path
          d="M88 109H101V125H88M94 115H100"
          fill="#B98E3F"
          stroke="#6C4C1C"
          strokeWidth="1.2"
        />
      </g>
    </svg>
  );
}

function BooksWatchCorner() {
  return (
    <svg
      viewBox="0 0 148 164"
      className="pointer-events-none w-24 h-28 sm:w-36 sm:h-40"
      fill="none"
      aria-hidden="true"
    >
      {/* Stacked Antique Gold-Tooled Leather Volumes */}
      <rect x="6" y="122" width="90" height="28" rx="2" fill="#372114" stroke="#190E08" strokeWidth="1.2" />
      <rect x="13" y="126" width="76" height="20" fill="#E8D7B6" fillOpacity="0.14" stroke="#B68B42" strokeWidth="0.85" />
      <path d="M22 126V146M78 126V146" stroke="#C89E4C" strokeWidth="1" />
      <rect x="4" y="95" width="80" height="25" rx="2" fill="#281810" stroke="#160C07" strokeWidth="1.2" />
      <path d="M18 99V116M36 99V116M54 99V116M70 99V116" stroke="#C89E4C" strokeWidth="1" />
      <rect x="9" y="70" width="70" height="23" rx="2" fill="#492B19" stroke="#22130A" strokeWidth="1.2" />
      <path d="M17 81.5H68" stroke="#D5AE5C" strokeWidth="0.95" strokeDasharray="3 3" />
      {/* Magnifying Glass with Reflective Lens */}
      <g transform="rotate(14 52 52)">
        <circle cx="52" cy="36" r="23" fill="#FBF4E4" fillOpacity="0.6" stroke="#855E22" strokeWidth="4" />
        <circle cx="52" cy="36" r="19" stroke="#DFC080" strokeWidth="1" />
        <path d="M40 28C43 22 50 19 57 20" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="49" y="59" width="6.5" height="38" rx="2.5" fill="#9E7634" stroke="#4D3613" strokeWidth="1" />
        <path d="M49 65H55.5M49 71H55.5M49 77H55.5" stroke="#5A3F16" strokeWidth="0.8" />
      </g>
      {/* Brass Pocket Watch with Roman Dial */}
      <circle cx="40" cy="123" r="22" fill="#B5893E" stroke="#4F3713" strokeWidth="1.5" />
      <circle cx="40" cy="123" r="17.5" fill="#FBF2DF" stroke="#7A5A26" strokeWidth="1" />
      <text x="40" y="111" textAnchor="middle" fontSize="5" fill="#3B2918" fontFamily="serif">XII</text>
      <text x="52" y="125" textAnchor="middle" fontSize="5" fill="#3B2918" fontFamily="serif">III</text>
      <text x="40" y="138" textAnchor="middle" fontSize="5" fill="#3B2918" fontFamily="serif">VI</text>
      <text x="27" y="125" textAnchor="middle" fontSize="5" fill="#3B2918" fontFamily="serif">IX</text>
      <path d="M40 123V112M40 123L48 127" stroke="#2D1D11" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="40" cy="123" r="2" fill="#6E141B" />
      <circle cx="40" cy="98" r="4.2" stroke="#6E4E1F" strokeWidth="1.4" />
    </svg>
  );
}

function WaxBookSeal() {
  return (
    <div className="inline-flex items-center justify-center gap-2 my-1" aria-hidden="true">
      {/* Left laurel sprig */}
      <svg viewBox="0 0 46 36" className="w-8 sm:w-10 h-auto" fill="none">
        <path d="M42 28C28 28 16 20 8 8" stroke="#8C672A" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M32 26C28 20 30 14 36 16C36 22 34 25 32 26Z" fill="#A67F3B" />
        <path d="M22 22C17 17 17 11 23 12C25 17 24 20 22 22Z" fill="#A67F3B" />
        <path d="M13 14C8 10 8 4 14 5C16 10 15 12 13 14Z" fill="#A67F3B" />
      </svg>

      {/* Crimson wax seal with open book inside laurel wreath */}
      <div className="relative inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full border border-[#5B0F15] bg-[radial-gradient(circle_at_35%_30%,#A6242E_0%,#7A141C_58%,#4D0A10_100%)] shadow-[0_6px_16px_rgba(36,20,14,0.45),inset_0_2px_6px_rgba(255,215,205,0.22),inset_0_-3px_8px_rgba(0,0,0,0.5)] shrink-0">
        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-[#E5C689]/45 flex items-center justify-center">
          <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
            <circle cx="18" cy="18" r="14" stroke="#E8CA8E" strokeOpacity="0.5" strokeWidth="0.7" strokeDasharray="2 2" />
            <path
              d="M18 12C14.5 10 10.5 10 8 11.5V23.5C10.5 22 14.5 22 18 24.5C21.5 22 25.5 22 28 23.5V11.5C25.5 10 21.5 10 18 12Z"
              stroke="#F3DDB0"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path d="M18 12V24.5" stroke="#F3DDB0" strokeWidth="1" />
          </svg>
        </div>
      </div>

      {/* Right laurel sprig */}
      <svg viewBox="0 0 46 36" className="w-8 sm:w-10 h-auto scale-x-[-1]" fill="none">
        <path d="M42 28C28 28 16 20 8 8" stroke="#8C672A" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M32 26C28 20 30 14 36 16C36 22 34 25 32 26Z" fill="#A67F3B" />
        <path d="M22 22C17 17 17 11 23 12C25 17 24 20 22 22Z" fill="#A67F3B" />
        <path d="M13 14C8 10 8 4 14 5C16 10 15 12 13 14Z" fill="#A67F3B" />
      </svg>
    </div>
  );
}

interface CertificateSheetProps {
  mode: 'individual' | 'group';
  recipientName?: string;
  recipientIndex?: number;
  allNames: string[];
  dateLabel: string;
  hostSignature: string;
  editable?: boolean;
  onChangeName?: (idx: number, val: string) => void;
  onChangeDate?: (val: string) => void;
  onChangeHost?: (val: string) => void;
  className?: string;
}

function CertificateParchmentCard({
  mode,
  recipientName = '',
  recipientIndex = 0,
  allNames,
  dateLabel,
  hostSignature,
  editable = false,
  onChangeName,
  onChangeDate,
  onChangeHost,
  className = '',
}: CertificateSheetProps) {
  return (
    <div
      className={`relative overflow-hidden border-[2px] border-[#8A6A33] bg-[radial-gradient(circle_at_50%_45%,#FBF2DE_0%,#EFE0BD_56%,#DEC08C_100%)] text-[#24180F] shadow-[0_24px_60px_-18px_rgba(0,0,0,0.72),inset_0_0_64px_rgba(104,70,24,0.28)] px-6 py-9 sm:px-14 sm:py-12 ${className}`}
    >
      {/* Aged Parchment Paper Grain SVG Filter Overlay */}
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.14] mix-blend-multiply"
        aria-hidden="true"
      >
        <filter id="certificate-parchment-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0.28" />
        </filter>
        <rect width="100%" height="100%" filter="url(#certificate-parchment-grain)" />
      </svg>

      {/* Inner double gold hairline frame */}
      <div className="pointer-events-none absolute inset-2.5 sm:inset-3.5 border border-[#8A6A33]/55" />
      <div className="pointer-events-none absolute inset-4 sm:inset-5 border border-[#8A6A33]/25" />

      {/* Four Decorative Corner Illustrations Inspired by the Photo */}
      <div className="pointer-events-none absolute top-0 left-0 z-0 opacity-95">
        <RoseBotanicalCluster />
      </div>
      <div className="pointer-events-none absolute top-0 right-1 z-0 opacity-95">
        <RibbonKeyCorner />
      </div>
      <div className="pointer-events-none absolute bottom-0 left-0 z-0 opacity-85 hidden sm:block">
        <BooksWatchCorner />
      </div>
      <div className="pointer-events-none absolute bottom-0 right-0 z-0 opacity-95">
        <RoseBotanicalCluster mirror />
      </div>

      {/* Main Certificate Content */}
      <div className="relative z-10 text-center max-w-2xl mx-auto">
        <TopBookScrollwork />

        <p className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.26em] text-[#2B1D13]">
          SUPPER &amp; SECRETS
        </p>
        <p className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.24em] text-[#473322] mt-1 mb-3">
          — THE CHAPTERED ARCHIVE —
        </p>

        <h3 className="font-script text-4xl sm:text-6xl leading-[1.08] text-[#6E141B] drop-shadow-[0_1px_0_rgba(255,255,255,0.45)] px-2">
          Certificate of Detective Excellence
        </h3>

        <CenterKeyDivider />

        <p className="font-display italic text-xl sm:text-2xl text-[#2F2015] mt-2 mb-3">
          Awarded to
        </p>

        {mode === 'individual' ? (
          <div className="max-w-md mx-auto mb-5">
            {editable && onChangeName ? (
              <input
                type="text"
                aria-label={`Investigator ${recipientIndex + 1} Name`}
                value={recipientName}
                onChange={(e) => onChangeName(recipientIndex, e.target.value)}
                placeholder="Enter Investigator Name"
                className="w-full bg-transparent border-b-[1.5px] border-[#4A3522] pb-1.5 text-center font-display text-2xl sm:text-3xl font-semibold text-[#24180F] placeholder:text-[#6B543C]/45 focus:outline-none focus:border-[#6E141B]"
              />
            ) : (
              <div className="border-b-[1.5px] border-[#4A3522] pb-1.5 min-h-[2.4rem]">
                <span className="font-display text-2xl sm:text-3xl font-semibold text-[#24180F]">
                  {recipientName || '\u00A0'}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-3 max-w-xl mx-auto mb-5">
            {allNames.map((name, idx) => (
              <div key={idx} className="border-b border-[#5A422B]/65 pb-1">
                {editable && onChangeName ? (
                  <input
                    id={`investigator-${idx}`}
                    type="text"
                    aria-label={`Investigator ${idx + 1} Name`}
                    value={name}
                    onChange={(e) => onChangeName(idx, e.target.value)}
                    placeholder={`Investigator 0${idx + 1}`}
                    className="w-full bg-transparent text-center font-display text-lg sm:text-xl font-semibold text-[#24180F] placeholder:text-[#6B543C]/45 focus:outline-none"
                  />
                ) : (
                  <span className="block font-display text-lg sm:text-xl font-semibold text-[#24180F]">
                    {name || `Investigator 0${idx + 1}`}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        <p className="font-display italic text-lg sm:text-xl leading-snug text-[#2B1D13] max-w-lg mx-auto mb-4">
          For outstanding curiosity, sharp thinking,
          <br className="hidden sm:inline" /> and invaluable teamwork in solving the mystery.
        </p>

        <p className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.16em] leading-relaxed text-[#24180F] max-w-md mx-auto mb-4">
          YOU HAVE SUCCESSFULLY IDENTIFIED ALL THE CLUES, DECODED THE MESSAGE, AND UNCOVERED THE
          MISSING CHAPTER.
        </p>

        {/* Fine Horizontal Filigree Rule */}
        <div className="flex items-center justify-center gap-3 max-w-xs mx-auto my-3" aria-hidden="true">
          <div className="h-px flex-1 bg-[#8A6A33]/55" />
          <span className="text-[#8A6A33] text-xs">✦</span>
          <div className="h-px flex-1 bg-[#8A6A33]/55" />
        </div>

        <p className="font-script text-2xl sm:text-3xl text-[#2F2015] mb-5">
          Official Member of the Society of Supper &amp; Secrets
        </p>

        {/* 3-Column Footer: Date · Crimson Book Wax Seal · The Host */}
        <div className="grid grid-cols-1 sm:grid-cols-3 items-end gap-4 max-w-xl mx-auto pt-1">
          <div className="order-2 sm:order-1">
            {editable && onChangeDate ? (
              <input
                type="text"
                aria-label="Certificate Date"
                value={dateLabel}
                onChange={(e) => onChangeDate(e.target.value)}
                className="w-full bg-transparent border-b border-[#4A3522]/75 pb-1 text-center font-display text-base sm:text-lg text-[#24180F] focus:outline-none focus:border-[#6E141B]"
              />
            ) : (
              <p className="border-b border-[#4A3522]/75 pb-1 font-display text-base sm:text-lg text-[#24180F]">
                {dateLabel}
              </p>
            )}
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#4A3522] mt-1">
              DATE
            </p>
          </div>

          <div className="order-1 sm:order-2 flex justify-center">
            <WaxBookSeal />
          </div>

          <div className="order-3">
            {editable && onChangeHost ? (
              <input
                type="text"
                aria-label="The Host Signature"
                value={hostSignature}
                onChange={(e) => onChangeHost(e.target.value)}
                placeholder="Sign or leave blank"
                className="w-full bg-transparent border-b border-[#4A3522]/75 pb-1 text-center font-script text-xl sm:text-2xl text-[#6E141B] placeholder:font-display placeholder:text-xs placeholder:italic placeholder:text-[#6B543C]/45 focus:outline-none focus:border-[#6E141B]"
              />
            ) : (
              <p className="border-b border-[#4A3522]/75 pb-1 min-h-[1.9rem] font-script text-xl sm:text-2xl text-[#6E141B]">
                {hostSignature || '\u00A0'}
              </p>
            )}
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#4A3522] mt-1">
              THE HOST
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DetectiveCertificate({
  investigatorNames,
  onChangeName,
}: DetectiveCertificateProps) {
  const [certMode, setCertMode] = useState<'individual' | 'group'>('individual');
  const [activeGuestIdx, setActiveGuestIdx] = useState(0);
  const [dateLabel, setDateLabel] = useState('January 30th 2027');
  const [hostSignature, setHostSignature] = useState('');

  return (
    <section className="archival-folio print-only-certificate p-6 sm:p-10">
      {/* Screen-only Host Controls */}
      <div className="no-print space-y-5 pb-6 mb-7 border-b border-[#C9A86A]/25">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A86A]/80 mb-1">
              Commemorative Keepsake
            </p>
            <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
              Certificate of Detective Excellence
            </h2>
            <p className="text-xs text-[#BFB49C] mt-1">
              Edit investigator names directly below, then print all {investigatorNames.length}{' '}
              individual certificates or a shared group keepsake.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#DFCA9B] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Printer className="w-4 h-4" strokeWidth={1.2} />
            <span>
              {certMode === 'individual'
                ? `Print All ${investigatorNames.length} Certificates`
                : 'Print Group Certificate'}
            </span>
          </button>
        </div>

        {/* Mode & Guest Selector */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="inline-flex border border-[#C9A86A]/35 bg-[#07130E] p-1 self-start">
            <button
              type="button"
              onClick={() => setCertMode('individual')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                certMode === 'individual'
                  ? 'bg-[#C9A86A] text-[#091711] font-semibold'
                  : 'text-[#DFCA9B] hover:bg-[#11281E]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" strokeWidth={1.2} />
              <span>Individual ({investigatorNames.length} Pages)</span>
            </button>
            <button
              type="button"
              onClick={() => setCertMode('group')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                certMode === 'group'
                  ? 'bg-[#C9A86A] text-[#091711] font-semibold'
                  : 'text-[#DFCA9B] hover:bg-[#11281E]'
              }`}
            >
              <Users className="w-3.5 h-3.5" strokeWidth={1.2} />
              <span>Group Sheet (All {investigatorNames.length})</span>
            </button>
          </div>

          {certMode === 'individual' && (
            <div className="flex flex-wrap gap-1.5">
              {investigatorNames.map((name, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveGuestIdx(idx)}
                  className={`px-3 py-1.5 text-[11px] border transition-colors ${
                    activeGuestIdx === idx
                      ? 'border-[#C9A86A] bg-[#163326] text-[#F2E4C4] font-semibold'
                      : 'border-[#C9A86A]/25 bg-[#07130E] text-[#BFB49C] hover:border-[#C9A86A]/55'
                  }`}
                >
                  {name.trim() || `Guest 0${idx + 1}`}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Interactive Screen Certificate Preview */}
      <div className="no-print">
        <CertificateParchmentCard
          mode={certMode}
          recipientName={investigatorNames[activeGuestIdx]}
          recipientIndex={activeGuestIdx}
          allNames={investigatorNames}
          dateLabel={dateLabel}
          hostSignature={hostSignature}
          editable
          onChangeName={onChangeName}
          onChangeDate={setDateLabel}
          onChangeHost={setHostSignature}
        />
      </div>

      {/* Print-Only Output: Prints all 6 individual certificates OR the single group certificate */}
      <div className="hidden print:block">
        {certMode === 'individual' ? (
          investigatorNames.map((name, idx) => (
            <CertificateParchmentCard
              key={idx}
              mode="individual"
              recipientName={name}
              recipientIndex={idx}
              allNames={investigatorNames}
              dateLabel={dateLabel}
              hostSignature={hostSignature}
              className="print-certificate-sheet"
            />
          ))
        ) : (
          <CertificateParchmentCard
            mode="group"
            allNames={investigatorNames}
            dateLabel={dateLabel}
            hostSignature={hostSignature}
            className="print-certificate-sheet"
          />
        )}
      </div>
    </section>
  );
}
