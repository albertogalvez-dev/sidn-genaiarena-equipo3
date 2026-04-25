import Link from 'next/link'
import { ThemeToggle } from '../components/ThemeToggle'

/**
 * Landing de entrada (`/`).
 *
 * Pantalla animada con el nombre del producto y un CTA "Comenzar" que lleva
 * al formulario de login (`/login`). Sin formularios aqui: la intro es solo
 * la carta de presentacion del producto.
 */
export default function IntroPage() {
  return (
    <div className="intro-root">
      {/* Orbes animados de fondo */}
      <span className="intro-orb intro-orb--1" aria-hidden="true" />
      <span className="intro-orb intro-orb--2" aria-hidden="true" />
      <span className="intro-orb intro-orb--3" aria-hidden="true" />

      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      <div className="intro-content">
        <h1 className="intro-title">
          BIOR<br />Strateg-IA
        </h1>

        <p className="intro-sub">
          Inteligencia competitiva para decisiones<br className="hidden sm:block" /> estratégicas en tiempo real.
        </p>

        <Link href="/login" className="intro-cta">
          Comenzar
        </Link>
      </div>
    </div>
  )
}
