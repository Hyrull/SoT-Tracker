import { useState, useEffect } from "react"
import "./CarouselBanner.scss"

const images = [
  "/assets/img/carouselbannerpics/banner1.webp",
  "/assets/img/carouselbannerpics/banner2.webp",
  "/assets/img/carouselbannerpics/banner3.webp",
]
const delay = 5000 // Carousel changes pic every 5s

export default function CarouselBanner() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false) // hovering / keyboard focus inside = someone's looking at it, don't swap the picture under them

  const next = () => setIndex((prev) => (prev + 1) % images.length)
  const prev = () => setIndex((prev) => (prev - 1 + images.length) % images.length)

  // A timeout per picture instead of one interval: any index change (autoplay, arrows, dots) restarts the 5s by itself,
  // which is what the old resetTimer() did by hand on every button
  useEffect(() => {
    // people who asked their system for less motion don't get autoplay (the arrows and dots still work)
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timeout = window.setTimeout(() => setIndex((current) => (current + 1) % images.length), delay)
    return () => clearTimeout(timeout)
  }, [index, paused])

  return (
    <div className="banner-carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}>
      <div className="carousel-container">
        {images.map((src, i) => (
          <img
            key={i}
            src={src}
            alt={`Banner ${i + 1}`}
            className={`carousel-image ${i === index ? "active" : ""}`}
          />
        ))}

        <button className="nav left" onClick={prev} aria-label="Previous image">
          <svg viewBox="0 0 24 24">
            <path
              d="M15 18l-6-6 6-6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <button className="nav right" onClick={next} aria-label="Next image">
          <svg viewBox="0 0 24 24">
            <path
              d="M9 6l6 6-6 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div className="dots">
        {images.map((_, i) => (
          <button
            key={i}
            type="button"
            className={`dot ${i === index ? "active" : ""}`}
            onClick={() => setIndex(i)}
            aria-label={`Show banner ${i + 1}`}
            aria-current={i === index}
          />
        ))}
      </div>
    </div>
  )
}
