import { Link } from 'react-router-dom';

export default function Logo({ to = '/', size = 32 }) {
  return (
    <Link to={to} className="logo" aria-label="BeatBox home">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id="bb-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ff5a7a" />
            <stop offset="1" stopColor="#ffb454" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill="url(#bb-grad)" />
        <rect x="7" y="14" width="4" height="10" rx="2" fill="#1a0710" />
        <rect x="14" y="7" width="4" height="17" rx="2" fill="#1a0710" />
        <rect x="21" y="11" width="4" height="13" rx="2" fill="#1a0710" />
      </svg>
      <span>BeatBox</span>
    </Link>
  );
}