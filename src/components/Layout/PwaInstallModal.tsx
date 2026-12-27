import React, { useMemo, useState } from 'react';
import { Check, Copy, PlusSquare, Share, Smartphone, X } from 'lucide-react';

interface PwaInstallModalProps {
  onClose: () => void;
}

const APP_URL = 'https://newel-six.vercel.app';

export const PwaInstallModal: React.FC<PwaInstallModalProps> = ({ onClose }) => {
  const [copied, setCopied] = useState(false);

  const env = useMemo(() => {
    if (typeof navigator === 'undefined') {
      return { isIOS: false, isAndroid: false, isInApp: false };
    }
    const ua = navigator.userAgent || '';
    const isIOS =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const isInApp = /Zalo|FBAN|FBAV|FB_IAB|Instagram|Line|TikTok|BytedanceWebview/i.test(ua);
    return { isIOS, isAndroid, isInApp };
  }, []);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(APP_URL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const input = document.createElement('input');
      input.value = APP_URL;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[2200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[var(--bg-card)] border border-[var(--border-strong)] overflow-hidden max-h-[90dvh] flex flex-col"
        style={{ boxShadow: 'var(--shadow-float)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-hairline)] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-[var(--text-primary)] text-sm sm:text-base leading-tight">
                Cài NewEL về iPhone
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Mở toàn màn hình như app thật, không thanh địa chỉ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto text-sm">
          {/* In-app browser warning (Zalo/FB/Messenger/TikTok) */}
          {env.isInApp && (
            <div className="rounded-xl bg-[var(--warning-soft)] border border-[var(--warning)]/30 p-3.5 space-y-2">
              <div className="text-xs font-semibold text-[var(--warning)]">
                ⚠️ Bạn đang mở trong trình duyệt Zalo / Facebook / TikTok
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Hãy bấm <b>Sao chép link</b> bên dưới, mở ứng dụng <b>Safari</b> trên iPhone rồi dán link vào để cài được nhé!
              </p>
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-full h-9 rounded-lg bg-[var(--warning)] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-90"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Đã sao chép link!' : 'Sao chép link mở bằng Safari'}</span>
              </button>
            </div>
          )}

          {/* 3-Step iPhone Safari Instructions */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wide">
              3 bước cài nhanh trên iPhone (Safari)
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-hairline)]">
              <div className="w-7 h-7 rounded-full bg-[var(--accent)] text-[var(--accent-text)] font-mono font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5">
                1
              </div>
              <div className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                Mở link bằng <b>Safari</b>, sau đó bấm nút{' '}
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-strong)] font-medium">
                  <Share className="w-3.5 h-3.5 text-[var(--accent)]" /> Chia sẻ
                </span>{' '}
                ở thanh dưới cùng màn hình.
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-hairline)]">
              <div className="w-7 h-7 rounded-full bg-[var(--accent)] text-[var(--accent-text)] font-mono font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5">
                2
              </div>
              <div className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                Cuộn xuống trong menu và chọn{' '}
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-strong)] font-medium">
                  <PlusSquare className="w-3.5 h-3.5 text-[var(--accent)]" /> Thêm vào Màn hình chính
                </span>{' '}
                (<i>Add to Home Screen</i>).
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-hairline)]">
              <div className="w-7 h-7 rounded-full bg-[var(--positive)] text-white font-mono font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5">
                3
              </div>
              <div className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                Bấm <b>Thêm (Add)</b> ở góc trên phải — icon <b>NewEL</b> sẽ xuất hiện ngoài màn hình chính và mở full màn hình như một app game thật!
              </div>
            </div>
          </div>

          {/* Copy link utility */}
          {!env.isInApp && (
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-hairline)]">
              <span className="text-xs font-mono text-[var(--text-secondary)] truncate pl-1">
                {APP_URL}
              </span>
              <button
                type="button"
                onClick={handleCopyLink}
                className="h-7 px-2.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] inline-flex items-center gap-1 shrink-0 cursor-pointer hover:bg-[var(--accent-soft)]"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[var(--positive)]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Đã copy' : 'Copy link'}</span>
              </button>
            </div>
          )}

          {/* Android note */}
          {!env.isIOS && (
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              <b>Android (Chrome):</b> bấm menu <b>⋮</b> góc trên phải → chọn <b>Cài đặt ứng dụng</b> (hoặc <i>Thêm vào màn hình chính</i>).
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[var(--border-hairline)] bg-[var(--bg-raised)]/50 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg ui-btn-primary text-xs font-semibold cursor-pointer"
          >
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
};
