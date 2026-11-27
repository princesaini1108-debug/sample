import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/Landing';
import { Login, Register, ForgotPassword } from './pages/Auth';
import Home from './pages/Home';
import Search from './pages/Search';
import { Moods, Mood } from './pages/Moods';
import Artist from './pages/Artist';
import Album from './pages/Album';
import Library from './pages/Library';
import Playlists from './pages/Playlists';
import PlaylistDetail from './pages/PlaylistDetail';
import Liked from './pages/Liked';
import UserProfile from './pages/UserProfile';
import Admin from './pages/Admin';
import Static from './pages/Static';
import Callback from './pages/Callback';
import NotFound from './pages/NotFound';

const guard = (el) => <ProtectedRoute>{el}</ProtectedRoute>;
const staff = (el) => <ProtectedRoute roles={['admin', 'superadmin']}>{el}</ProtectedRoute>;

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/callback" element={<Callback />} />
      <Route element={<Layout />}>
        <Route path="/home" element={<Home />} />
        <Route path="/search" element={<Search />} />
        <Route path="/moods" element={<Moods />} />
        <Route path="/mood/:moodId" element={<Mood />} />
        <Route path="/artist/:id" element={<Artist />} />
        <Route path="/album/:id" element={<Album />} />
        <Route path="/playlist/:id" element={<PlaylistDetail />} />
        <Route path="/user/:id" element={<UserProfile />} />
        <Route path="/library" element={guard(<Library />)} />
        <Route path="/playlists" element={guard(<Playlists />)} />
        <Route path="/liked" element={guard(<Liked />)} />
        <Route path="/admin" element={staff(<Admin />)} />
        <Route path="/superadmin" element={<ProtectedRoute roles={['superadmin']}><Admin /></ProtectedRoute>} />
        <Route path="/about" element={<Static page="about" />} />
        <Route path="/contact" element={<Static page="contact" />} />
        <Route path="/privacy" element={<Static page="privacy" />} />
        <Route path="/terms" element={<Static page="terms" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
