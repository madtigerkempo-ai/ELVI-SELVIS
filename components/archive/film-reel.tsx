'use client'

import { useRef, useState } from 'react'
import { getPhoto, type FolderDef } from '@/lib/data'
import { usePhotoLab } from './photo-lab'
import { X, Calendar, MapPin } from 'lucide-react'

const HOLD_MS = 1400

function FilmFrame({ photoId, index }: { photoId: string; index: number }) {
  const { detach, detachedIds } = usePhotoLab()
  const frameRef = useRef<HTMLDivElement>(null)
  const holdTimer = useRef<number | null>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const [charging, setCharging] = useState(false)
  const photo = getPhoto(photoId)
  const detached = detachedIds.has(photoId)
  if (!photo) return null

  const clearHold = () => {
    if (holdTimer.current) {
      window.clearTimeout(holdTimer.current)
      holdTimer.current = null
    }
    setCharging(false)
  }
  const onPointerDown = (e: React.PointerEvent) => {
    if (detached) return
    pointer.current = { x: e.clientX, y: e.clientY }
    setCharging(true)
    holdTimer.current = window.setTimeout(() => {
      const el = frameRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      detach(photo.id, rect, pointer.current.x, pointer.current.y)
      setCharging(false)
    }, HOLD_MS)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    pointer.current = { x: e.clientX, y: e.clientY }
  }

  return (
    <div className="relative mx-auto flex w-full max-w-xl gap-3 py-6">
      <div aria-hidden className="flex flex-col justify-between py-1">
        {Array.from({ length: 8 }).map((_, i) => (
          <span key={i} className="h-3 w-5 rounded-[2px] bg-black/70" />
        ))}
      </div>
      <div
        ref={frameRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={clearHold}
        onPointerLeave={clearHold}
        className="relative flex-1 touch-none select-none overflow-hidden rounded-[3px] border-2 border-black/70 bg-black"
        style={{ cursor: detached ? 'default' : 'grab' }}
      >
        {detached ? (
          <div className="flex aspect-[4/3] w-full items-center justify-center border border-dashed border-white/30 text-[10px] uppercase tracking-widest text-white/50">
            torn from the reel — find it floating
          </div>
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.src}
              alt={photo.title}
              crossOrigin="anonymous"
              draggable={false}
              className="aspect-[4/3] w-full object-cover"
            />
            <span
              aria-hidden
              className="absolute inset-x-3 bottom-2 h-0.5 origin-left rounded-full bg-primary transition-transform ease-linear"
              style={{
                transform: `scaleX(${charging ? 1 : 0})`,
                transitionDuration: charging ? `${HOLD_MS}ms` : '150ms',
              }}
            />
          </>
        )}
        <div className="bg-black/85 p-4 text-white">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/60">
            <span>Frame {index + 1}</span>
            <span className="h-px flex-1 bg-white/20" />
            <span>{photo.date}</span>
          </div>
          <h3 className="mt-1 font-serif text-xl italic">{photo.title}</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-white/70">{photo.caption}</p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] uppercase tracking-widest text-white/50">
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {photo.location}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {photo.date}
            </span>
          </div>
        </div>
      </div>
      <div aria-hidden className="flex flex-col justify-between py-1">
        {Array.from({ length: 8 }).map((_, i) => (
          <span key={i} className="h-3 w-5 rounded-[2px] bg-black/70" />
        ))}
      </div>
    </div>
  )
}

export function FilmReel({ folder, onClose }: { folder: FolderDef | null; onClose: () => void }) {
  if (!folder) return null
  return (
    <div className="fixed inset-0 z-[38] overflow-y-auto bg-[#0b0b0c]">
      <div className="grain sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#0b0b0c]/95 px-5 py-4 backdrop-blur sm:px-8">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-primary">Screening Room</p>
          <h2 className="font-serif text-2xl italic text-white sm:text-3xl">{folder.title}</h2>
        </div>
        <button
          onClick={onClose}
          aria-label="Close reel"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white hover:text-black"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <p className="px-5 pt-6 text-center text-[10px] uppercase tracking-widest text-white/40 sm:px-8">
        Scroll to watch the reel · hold a frame to pull it out
      </p>
      <div className="px-5 pb-24 sm:px-8">
        {folder.photoIds.map((id, i) => (
          <FilmFrame key={id} photoId={id} index={i} />
        ))}
      </div>
    </div>
  )
}
