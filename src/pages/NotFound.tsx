import { Link } from '../router';

export default function NotFound() {
  return (
    <div className="wrap notfound">
      <div className="big">404</div>
      <h1 className="page-title">This hall is empty</h1>
      <p className="lede" style={{ margin: '0 auto 24px' }}>
        The page you asked for does not exist. The council is still waiting.
      </p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to="/" className="btn">Back home</Link>
        <Link to="/play" className="btn btn-ghost">Open the council</Link>
      </div>
    </div>
  );
}
