'use client'

import { useState } from 'react'

export function ProductGallery({ images, title }: { images: { full: string; alt: string }[]; title: string }) {
  const [i, setI] = useState(0)
  if (!images.length) return <div className="gallery gallery--empty">ADAX</div>
  const cur = images[Math.min(i, images.length - 1)]
  return (
    <div className="gallery">
      <div className="gallery__main">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cur.full} alt={cur.alt || title} />
      </div>
      {images.length > 1 && (
        <div className="gallery__thumbs">
          {images.map((im, idx) => (
            <button
              key={im.full}
              type="button"
              className={idx === i ? 'is-active' : ''}
              onClick={() => setI(idx)}
              aria-label={`${title} ${idx + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={im.full} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
