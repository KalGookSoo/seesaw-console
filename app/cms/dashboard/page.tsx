export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p>Welcome to the Seesaw Console Dashboard.</p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg border p-4 shadow-sm">
          <h2 className="font-semibold">Visitor Statistics</h2>
          <p className="text-muted-foreground text-sm">Real-time visitor counts.</p>
        </div>
        <div className="rounded-lg border p-4 shadow-sm">
          <h2 className="font-semibold">Recent Articles</h2>
          <p className="text-muted-foreground text-sm">Lately published content.</p>
        </div>
        <div className="rounded-lg border p-4 shadow-sm">
          <h2 className="font-semibold">System Status</h2>
          <p className="text-muted-foreground text-sm">Health check of the site services.</p>
        </div>
      </div>
    </div>
  );
}
