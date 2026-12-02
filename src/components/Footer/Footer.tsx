import { Logo } from '@/components/Logo'
import './Footer.css'

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__brand">
        <Logo className="footer__logo" width={76} />
        <span>Perto de quem pensa longe.</span>
      </div>
      <div className="footer__meta">
        <span>© 2026 Looe</span>
        <span>Protótipo · textos, números e prazos ilustrativos</span>
      </div>
    </footer>
  )
}
