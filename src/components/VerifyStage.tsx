/**
 * Tekshirish sahnasi: mahsulotning "soyasi" turadi.
 *  - idle:    soya sekin suzadi, skaner chizig'i aylanadi
 *  - ok:      skaner o'tadi, mahsulot pastdan yuqoriga rangga kiradi, yashil muhr tushadi
 *  - notfound: skaner o'tadi, soya "yo'q" deb bosh chayqaydi, sariq "TOPILMADI" pechat (xato terilgan bo'lishi mumkin)
 *  - blocked:  soya qizaradi va silkinadi, qizil "BLOKLANGAN" pechat
 * Hammasi CSS animatsiya (JS kerak emas). prefers-reduced-motion'da animatsiyasiz yakuniy holat.
 */
type Kind = 'idle' | 'ok' | 'notfound' | 'blocked'

type Props = {
  kind: Kind
  image: string
  alt: string
  flat?: boolean
  labels: { idleHint: string; idleHintHidden?: boolean; seal: string; stamp?: string; stampSub?: string }
}

const SPARKS = Array.from({ length: 10 }, (_, i) => i)

export function VerifyStage({ kind, image, alt, flat, labels }: Props) {
  return (
    <div className={`vstage vstage--${kind}${flat ? ' vstage--flat' : ''}`} aria-hidden="true">
      <div className="vstage__grid" />
      <div className="vstage__halo" />

      <div className="vstage__product">
        <img className="vstage__shadow" src={image} alt="" draggable={false} />
        <img className="vstage__real" src={image} alt={alt} draggable={false} />
        <div className="vstage__scan" />
      </div>
      <div className="vstage__floor" />

      {kind === 'idle' && !labels.idleHintHidden && <p className="vstage__hint">{labels.idleHint}</p>}

      {kind === 'ok' && (
        <>
          <div className="vstage__sparks">
            {SPARKS.map((i) => (
              <i key={i} style={{ ['--a' as string]: `${i * 36}deg`, ['--d' as string]: `${(i % 3) * 60}ms` }} />
            ))}
          </div>
          <div className="vseal">
            <svg viewBox="0 0 200 200">
              <defs>
                <path id="vseal-circle" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
              </defs>
              <circle className="vseal__bg" cx="100" cy="100" r="92" />
              <circle className="vseal__ring" cx="100" cy="100" r="58" />
              <g className="vseal__text">
                <text>
                  <textPath href="#vseal-circle" textLength={462} lengthAdjust="spacing">
                    {labels.seal}
                  </textPath>
                </text>
              </g>
              <path className="vseal__check" d="M72 102 l19 19 l38 -42" />
            </svg>
          </div>
        </>
      )}

      {(kind === 'notfound' || kind === 'blocked') && (
        <>
          <div className="vstamp__wave" />
          <div className="vstamp">
            <svg viewBox="0 0 360 170">
              <defs>
                <filter id="vstamp-ink" x="-10%" y="-10%" width="120%" height="120%">
                  {/* qirralari notekis bo'lsin */}
                  <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3" result="warp" />
                  <feDisplacementMap in="SourceGraphic" in2="warp" scale="5" result="rough" />
                  {/* siyoh yetmagan dog'lar */}
                  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="8" result="grain" />
                  <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.7 1.5" result="holes" />
                  <feComposite in="rough" in2="holes" operator="in" />
                </filter>
              </defs>
              <g filter="url(#vstamp-ink)">
                <rect x="10" y="10" width="340" height="150" rx="16" className="vstamp__frame" />
                <rect x="22" y="22" width="316" height="126" rx="10" className="vstamp__frame vstamp__frame--thin" />
                <text x="180" y="98" className="vstamp__word" textLength={280} lengthAdjust="spacingAndGlyphs">
                  {labels.stamp}
                </text>
                <text x="180" y="132" className="vstamp__sub">
                  {kind === 'blocked' ? '✕' : '?'} {labels.stampSub} {kind === 'blocked' ? '✕' : '?'}
                </text>
              </g>
            </svg>
          </div>
        </>
      )}
    </div>
  )
}
