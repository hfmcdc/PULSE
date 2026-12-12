'use client';
import { useEffect, useRef, useState } from 'react';
import { badgeInfo, badgeUrl, shareCardSvg, svgUrl } from '@/lib/badges';

async function toPng(svg: string): Promise<Blob> {
  const img = new Image();
  img.src = svgUrl(svg);
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1080;
  canvas.getContext('2d')!.drawImage(img, 0, 0, 1080, 1080);
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('no_image'))), 'image/png'));
}

/** Pop-up with the badge and the share buttons. */
export function BadgeShare({ id, player, onClose }: { id: string; player: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [failed, setFailed] = useState(false);
  const { name, requirement } = badgeInfo(id);

  useEffect(() => { if (ref.current && !ref.current.open) ref.current.showModal(); }, []);
  // The picture is made as soon as the pop-up opens: phones only allow sharing straight from a tap.
  useEffect(() => {
    let live = true;
    toPng(shareCardSvg(id, player))
      .then((b) => { if (live) setFile(new File([b], `pulse-${id}.png`, { type: 'image/png' })); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [id, player]);

  const canShare = !!file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
  const text = () => `I earned the "${name}" badge on PULSE. Can you get it? ${window.location.origin}`;

  async function share() {
    try { await navigator.share({ files: [file!], text: text() }); } catch { /* closed by the player */ }
  }
  function save() {
    const url = URL.createObjectURL(file!);
    const a = document.createElement('a');
    a.href = url; a.download = file!.name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const second = 'rounded border border-line px-4 py-3 font-semibold text-t1 disabled:opacity-40';
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }} aria-label={`${name} badge`}
      className="w-[min(92vw,380px)] rounded-lg border border-line bg-ink-900 p-0 text-t1 backdrop:bg-black/80">
      <div className="pop-in flex flex-col gap-2 p-5 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={badgeUrl(id)} alt="" className="mx-auto w-56" />
        <h2 className="font-display text-2xl font-bold">{name}</h2>
        <p className="mb-2 text-sm text-t2">{requirement}</p>
        {canShare && <button type="button" onClick={share} className="rounded bg-signal px-4 py-3 font-semibold text-ink-950">Share to WhatsApp, Instagram and more</button>}
        <button type="button" onClick={save} disabled={!file} className={second}>Save picture</button>
        {!canShare && <button type="button" onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(text())}`, '_blank', 'noopener')} className={second}>Send message on WhatsApp</button>}
        {failed && <p className="text-sm text-danger">The picture could not be made on this browser.</p>}
        <button type="button" onClick={() => ref.current?.close()} className="py-2 text-sm text-t2 underline">Close</button>
      </div>
    </dialog>
  );
}
