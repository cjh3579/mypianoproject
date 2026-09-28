export default function LoadingPanel() {
  return (
    <div className="grid animate-pulse gap-6 md:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-64 rounded-3xl bg-forest/5" />
      ))}
    </div>
  );
}
