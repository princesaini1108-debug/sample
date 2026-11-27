import { Link } from 'react-router-dom';

export default function Logo({ to = '/', size = 32 }) {
  return (
    <Link to={to} className="logo" aria-label="BeatBox home">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#1DB954" />
        <rect x="7" y="14" width="4" height="10" rx="2" fill="#000" />
        <rect x="14" y="7" width="4" height="17" rx="2" fill="#000" />
        <rect x="21" y="11" width="4" height="13" rx="2" fill="#000" />
      </svg>
      <span>BeatBox</span>
    </Link>
  );
}
