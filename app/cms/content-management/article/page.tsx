export default function ArticleManagementPage() {
  return (
    <div className="flex flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold">Article Management</h1>
      <p>Write, edit, and publish articles.</p>
      {/* Article List placeholder */}
      <div className="rounded-lg border p-4">
        <p className="text-muted-foreground">Article list and editor will go here.</p>
      </div>
    </div>
  );
}
