export default function CategoryManagementPage() {
  return (
    <div className="flex flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold">Category Management</h1>
      <p>Create, update, and delete categories to organize your articles.</p>
      {/* Category Tree placeholder */}
      <div className="rounded-lg border p-4">
        <p className="text-muted-foreground">Category tree view will go here.</p>
      </div>
    </div>
  );
}
