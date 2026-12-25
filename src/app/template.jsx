/** Re-mounts on every navigation, so each page gets the short entrance in base.css. */
export default function Template({ children }) {
  return <div className="page">{children}</div>;
}
