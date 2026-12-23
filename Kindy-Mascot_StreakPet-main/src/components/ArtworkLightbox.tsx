import React, { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Download, X } from 'lucide-react';
import { ArtworkItem, downloadAssetAsPng } from '../data/conceptStudio';

interface ArtworkLightboxProps {
  artworks: ArtworkItem[];
  activeId: string | null;
  onClose: () => void;
  onSelect: (id: string) => void;
}

export const ArtworkLightbox: React.FC<ArtworkLightboxProps> = ({
  artworks,
  activeId,
  onClose,
  onSelect,
}) => {
  const [downloadState, setDownloadState] = useState<'idle' | 'saving' | 'saved'>('idle');

  const activeIndex = activeId ? artworks.findIndex((item) => item.id === activeId) : -1;
  const activeArtwork = activeIndex >= 0 ? artworks[activeIndex] : null;

  useEffect(() => {
    setDownloadState('idle');
  }, [activeId]);

  useEffect(() => {
    if (!activeArtwork) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        const nextIndex = (activeIndex + 1) % artworks.length;
        onSelect(artworks[nextIndex].id);
      } else if (event.key === 'ArrowLeft') {
        const prevIndex = (activeIndex - 1 + artworks.length) % artworks.length;
        onSelect(artworks[prevIndex].id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [activeArtwork, activeIndex, artworks, onClose, onSelect]);

  if (!activeArtwork) return null;

  const goPrev = () => {
    const prevIndex = (activeIndex - 1 + artworks.length) % artworks.length;
    onSelect(artworks[prevIndex].id);
  };

  const goNext = () => {
    const nextIndex = (activeIndex + 1) % artworks.length;
    onSelect(artworks[nextIndex].id);
  };

  const handleDownload = async () => {
    if (downloadState === 'saving') return;
    setDownloadState('saving');
    try {
      await downloadAssetAsPng(activeArtwork.src, activeArtwork.pngFilename);
      setDownloadState('saved');
      window.setTimeout(() => setDownloadState('idle'), 1800);
    } catch {
      setDownloadState('idle');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Full-screen preview of ${activeArtwork.title}`}
      className="fixed inset-0 z-50 flex flex-col bg-[#0F2033]/88 backdrop-blur-md p-4 sm:p-6"
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="mx-auto w-full max-w-6xl flex items-center justify-between gap-4 pb-4 text-[#F8FAFC]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 text-xs font-mono text-[#C6E8F8]/85 tabular-nums">
            <span>
              {activeIndex + 1} / {artworks.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>{activeArtwork.aspectRatio}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{activeArtwork.pngFilename}</span>
          </div>
          <h2 className="mt-0.5 text-base sm:text-lg font-bold tracking-tight text-[#F8FAFC] truncate">
            {activeArtwork.title}
          </h2>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloadState === 'saving'}
            className="h-10 px-4 rounded-full bg-[#F8FAFC] hover:bg-[#C6E8F8] text-[#0F2033] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#FEE88C] focus-visible:outline-offset-2"
          >
            {downloadState === 'saved' ? (
              <>
                <Check className="w-4 h-4 text-[#1E6B47] shrink-0" />
                <span>Saved PNG</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 shrink-0" />
                <span>{downloadState === 'saving' ? 'Exporting…' : 'Download PNG'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="h-10 w-10 rounded-full bg-[#F8FAFC]/12 hover:bg-[#F8FAFC]/22 border border-[#F8FAFC]/20 text-[#F8FAFC] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#FEE88C] focus-visible:outline-offset-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Center Image Stage with Prev/Next Controls */}
      <div
        className="relative flex-1 min-h-0 mx-auto w-full max-w-6xl flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous artwork"
          className="hidden sm:inline-flex absolute left-0 z-10 h-11 w-11 rounded-full bg-[#F8FAFC]/14 hover:bg-[#F8FAFC]/25 border border-[#F8FAFC]/20 text-[#F8FAFC] items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FEE88C]"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="max-h-full max-w-full flex items-center justify-center px-0 sm:px-16">
          <img
            src={activeArtwork.src}
            alt={activeArtwork.title}
            referrerPolicy="no-referrer"
            className="max-h-[calc(100vh-170px)] max-w-full w-auto h-auto rounded-[24px] shadow-2xl border border-[#F8FAFC]/15 bg-[#F4F6F8] object-contain"
          />
        </div>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next artwork"
          className="hidden sm:inline-flex absolute right-0 z-10 h-11 w-11 rounded-full bg-[#F8FAFC]/14 hover:bg-[#F8FAFC]/25 border border-[#F8FAFC]/20 text-[#F8FAFC] items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FEE88C]"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Bottom Details & Mobile Prev/Next */}
      <div
        className="mx-auto w-full max-w-6xl pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#C6E8F8]/85"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-center sm:text-left">{activeArtwork.details.join(' · ')}</p>

        <div className="flex sm:hidden items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            className="h-9 px-3.5 rounded-full bg-[#F8FAFC]/14 text-[#F8FAFC] font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev</span>
          </button>
          <button
            type="button"
            onClick={goNext}
            className="h-9 px-3.5 rounded-full bg-[#F8FAFC]/14 text-[#F8FAFC] font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
