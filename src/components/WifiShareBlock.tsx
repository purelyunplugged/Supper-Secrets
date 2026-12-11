import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, QrCode, Wifi } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { archiveAudio } from '../utils/sound';

interface WifiShareBlockProps {
  compact?: boolean;
}

export function WifiShareBlock({ compact = false }: WifiShareBlockProps) {
  const { roomId, lanUrls } = useArchive();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const hostname = window.location.hostname;
    const isLoopback = hostname === 'localhost' || hostname === '127.0.0.1';
    const base = isLoopback && lanUrls.length > 0 ? lanUrls[0] : window.location.origin;
    return `${base}/?room=${encodeURIComponent(roomId)}`;
  }, [roomId, lanUrls]);

  useEffect(() => {
    let active = true;
    if (!shareUrl) return;
    QRCode.toDataURL(shareUrl, {
      width: 240,
      margin: 1,
      color: {
        dark: '#091711',
        light: '#F4EDE0',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [shareUrl]);

  const handleCopyUrl = () => {
    if (!shareUrl) return;
    archiveAudio.playTick();
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 1800);
  };

  const handleCopyCode = () => {
    archiveAudio.playTick();
    navigator.clipboard?.writeText(roomId).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <div
      className={`border border-[#C9A86A]/35 bg-[#07130E] ${
        compact ? 'p-4' : 'p-5'
      } space-y-4`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#C9A86A]/20">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#C9A86A]">
          <Wifi className="w-4 h-4" strokeWidth={1.25} />
          <span>Same-WiFi &amp; QR Table Sync</span>
        </div>
        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#C9A86A]/35 text-[10px] font-mono uppercase tracking-[0.14em] text-[#DFCA9B] hover:border-[#C9A86A]"
        >
          {copiedCode ? (
            <>
              <Check className="w-3 h-3 text-emerald-300" />
              <span>Code Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Code: {roomId}</span>
            </>
          )}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="shrink-0 p-2 bg-[#F4EDE0] border border-[#C9A86A]/70 shadow-lg">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR code for table ${roomId}`}
              className={compact ? 'w-24 h-24 block' : 'w-28 h-28 block'}
            />
          ) : (
            <div
              className={`${
                compact ? 'w-24 h-24' : 'w-28 h-28'
              } flex items-center justify-center text-[#091711]/50`}
            >
              <QrCode className="w-8 h-8" strokeWidth={1.2} />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2.5 text-center sm:text-left">
          <p className="text-xs text-[#DFCA9B]/90 leading-snug">
            Any phone, tablet, or laptop on the same WiFi network (or opening this link) joins table{' '}
            <strong className="font-mono text-[#F2E4C4]">{roomId}</strong> automatically.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <code className="flex-1 truncate bg-[#091711] border border-[#C9A86A]/25 px-3 py-2 text-[11px] font-mono text-[#EDE3CE]/85 select-all">
              {shareUrl}
            </code>
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-[#C9A86A] text-[#091711] text-[10px] uppercase tracking-[0.14em] font-semibold hover:bg-[#DFCA9B] transition-colors shrink-0"
            >
              {copiedUrl ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
