import { useState } from 'react'

/**
 * NUST emblem component.
 *
 * Shows /assets/nust-logo.png when the file exists. Falls back to the
 * "N" circle so the UI is never broken before the image is uploaded.
 *
 * Usage:  <NustLogo size={40} className="me-2" />
 */
export default function NustLogo({ size = 40, className = '' }) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div
        className={`d-flex align-items-center justify-content-center rounded-circle bg-nust-gold text-white fw-bold flex-shrink-0 ${className}`}
        style={{ width: size, height: size, fontSize: size * 0.4 }}
      >
        N
      </div>
    )
  }

  return (
    <img
      src="/assets/nust-logo.png"
      alt="NUST Emblem"
      width={size}
      height={size}
      className={`rounded-circle flex-shrink-0 ${className}`}
      style={{ objectFit: 'contain', background: '#003366' }}
      onError={() => setFailed(true)}
    />
  )
}
