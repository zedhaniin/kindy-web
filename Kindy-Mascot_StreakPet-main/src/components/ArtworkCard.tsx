import React, { useState } from 'react';
import { Check, Download, Maximize2 } from 'lucide-react';
import { ArtworkItem, downloadAssetAsPng } from '../data/conceptStudio';

interface ArtworkCardProps {
  artwork: ArtworkItem;
  onOpenLightbox: (artwork: ArtworkItem) => void;
  compact?: boolean;
}

export const ArtworkCard: React.FC<ArtworkCardProps> = ({
  artwork,
  onOpenLightbox,
  compact = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [downloadState, setDownloadState] = useState<'idle' | 'saving' | 'saved'>('idle');

  const handleDownload = async (event: React.MouseEvent) => {
    event.stopPropagation();
    if (downloadState === 'saving') return;
    setDownloadState('saving');
    try {
      await downloadAssetAsPng(artwork.src, artwork.pngFilename);
      setDownloadState('saved');
      window.setTimeout(() => setDownloadState('idle'), 1800);
    } catch {
      setDownloadState('idle');
    }
  };

  const aspectClass = artwork.aspectRatio === '9:16' ? 'aspect-[9/16]' : 'aspect-square';

  return (
    <article className="neo-bento-card rounded-[26px] p-4 sm:p-5 flex flex-col gap-4 transition-shadow duration-200 hover:shadow-[0_18px_36px_-14px_rgba(15,32,51,0.12)]">
      {/* Clickable Artwork Frame */}
      <div className="relative group rounded-[18px] overflow-hidden bg-[#F4F6F8] border border-[#D6E2EE]/80">
        <button
          type="button"
          onClick={() => onOpenLightbox(artwork)}
          aria-label={`Open full-screen lightbox for ${artwork.title}`}
          className={`block w-full ${aspectClass} overflow-hidden cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#0F2033] focus-visible:outline-offset-2`}
        >
          {imgFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-[#C6E8F8]/35 to-[#F4F6F8]">
              <span className="font-mono text-xs text-[#526478]">{artwork.aspectRatio}</span>
              <span className="mt-1 text-sm font-semibold text-[#0F2033]">{artwork.title}</span>
            </div>
          ) : (
            <img
              src={artwork.src}
              alt={artwork.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
            />
          )}
        </button>

        {/* Quiet Floating Zoom Affordance on Hover */}
        <button
          type="button"
          onClick={() => onOpenLightbox(artwork)}
          aria-label={`Zoom ${artwork.title}`}
          className="absolute top-3 right-3 h-9 px-3 rounded-full bg-[#F8FAFC]/92 backdrop-blur-sm border border-[#D6E2EE] text-[#0F2033] text-xs font-semibold inline-flex items-center gap-1.5 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-200 cursor-pointer shadow-sm whitespace-nowrap"
        >
          <Maximize2 className="w-3.5 h-3.5 shrink-0" />
          <span>Zoom</span>
        </button>
      </div>

      {/* Caption & One-Click PNG Export */}
      <div className="flex flex-col gap-3 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[15px] sm:text-base font-bold tracking-[-0.015em] text-[#0F2033] leading-snug">
              {artwork.title}
            </h3>
            <p className="mt-0.5 text-xs sm:text-[13px] text-[#526478] leading-relaxed">
              {artwork.subtitle}
            </p>
          </div>
          <span className="font-mono text-[11px] text-[#526478] tabular-nums shrink-0 pt-0.5">
            {artwork.aspectRatio}
          </span>
        </div>

        {/* Clean Unboxed Detail Metadata */}
        {!compact && (
          <div className="text-xs text-[#526478] leading-relaxed border-t border-[#D6E2EE]/80 pt-3">
            {artwork.details.join(' · ')}
          </div>
        )}

        {/* Action Row */}
        <div className="mt-auto pt-1 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onOpenLightbox(artwork)}
            className="text-xs font-semibold text-[#526478] hover:text-[#0F2033] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#0F2033] focus-visible:outline-offset-2 rounded"
          >
            Inspect full size
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={downloadState === 'saving' || imgFailed}
            className="h-9 px-3.5 rounded-full bg-[#F4F6F8] hover:bg-[#C6E8F8]/55 border border-[#D6E2EE] text-[#0F2033] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0F2033] focus-visible:outline-offset-2"
          >
            {downloadState === 'saved' ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#1E6B47] shrink-0" />
                <span>Saved PNG</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>{downloadState === 'saving' ? 'Exporting…' : 'Download PNG'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
