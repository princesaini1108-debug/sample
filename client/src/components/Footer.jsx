import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="footer">
      <Logo size={26} />
      <nav><Link to="/about">About</Link><Link to="/contact">Contact</Link><Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms and Conditions</Link></nav>
      <p className="muted small">© {new Date().getFullYear()} BeatBox. Music data and playback powered by Spotify.</p>
    </footer>
  );
}
