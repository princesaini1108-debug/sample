import { Link } from 'react-router-dom';

export default function NotFound() {
  return (<div className="center pad"><h1 className="page-title">Page not found</h1><p className="muted">The page you opened does not exist.</p><Link to="/home" className="btn btn-green">Go to Home</Link></div>);
}
