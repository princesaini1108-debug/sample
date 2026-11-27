import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { Home, Search, Library, ListMusic, Heart, Smile, LogOut, User, Shield, ChevronDown } from 'lucide-react';
import Logo from './Logo';
import Player from './Player';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';

const nav = [
  { to: '/home', icon: Home, label: 'Home' },
  { to: '/search', icon: Search, label: 'Search' },
  { to: '/moods', icon: Smile, label: 'Moods' },
  { to: '/library', icon: Library, label: 'Your Library', auth: true },
  { to: '/playlists', icon: ListMusic, label: 'Playlists', auth: true },
  { to: '/liked', icon: Heart, label: 'Liked Songs', auth: true },
];

export default function Layout() {
  const { user, logout, dashboardFor } = useAuth();
  const player = usePlayer();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);
  const items = nav.filter((n) => !n.auth || user);

  const submit = (e) => { e.preventDefault(); if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`); };
  const doLogout = async () => { await logout(); setMenu(false); navigate('/'); };

  return (
    <div className="app">
      <aside className="sidebar">
        <Logo to="/" />
        <nav>{items.map(({ to, icon: I, label }) => (<NavLink key={to} to={to}><I size={22} /> {label}</NavLink>))}</nav>
        {user && ['admin', 'superadmin'].includes(user.role) && (
          <nav className="side-admin"><NavLink to={dashboardFor(user)}><Shield size={22} /> {user.role === 'superadmin' ? 'Super Admin' : 'Admin'}</NavLink></nav>
        )}
        <div className="side-foot">
          <Link to="/about">About</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link>
        </div>
      </aside>

      <div className="main-col">
        <header className="topbar">
          <div className="mobile-logo"><Logo to="/" size={28} /></div>
          <form onSubmit={submit} className="searchbar" role="search">
            <Search size={18} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search songs or artists" aria-label="Search" />
          </form>
          {user ? (
            <div className="profile-menu">
              <button className="profile-btn" onClick={() => setMenu(!menu)} aria-haspopup="menu" aria-expanded={menu}>
                {user.profileImage ? <img src={user.profileImage} alt="" /> : <span className="avatar">{user.name[0]}</span>}
                <span className="hide-sm">{user.username}</span><ChevronDown size={16} />
              </button>
              {menu && (
                <div className="menu" role="menu" onClick={() => setMenu(false)}>
                  <Link to={`/user/${user._id}`}><User size={16} /> Profile</Link>
                  {player.status === 'ready' || player.status === 'connecting'
                    ? <button onClick={player.disconnect}>Disconnect Spotify</button>
                    : <button onClick={player.connect}>Connect Spotify</button>}
                  <button onClick={doLogout}><LogOut size={16} /> Log out</button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-btns"><Link to="/login" className="btn btn-ghost">Log in</Link><Link to="/register" className="btn btn-green">Sign up</Link></div>
          )}
        </header>
        <main className="content"><Outlet /></main>
      </div>

      <Player />
      <nav className="bottom-nav" aria-label="Main">
        {items.slice(0, 5).map(({ to, icon: I, label }) => (<NavLink key={to} to={to}><I size={22} /><span>{label.replace('Your ', '')}</span></NavLink>))}
      </nav>
    </div>
  );
}
