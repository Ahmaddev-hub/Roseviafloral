/** A template remounts on every navigation, so each storefront page fades softly in. */
export default function StoreTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
