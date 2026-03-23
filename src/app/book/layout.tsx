export default function BookingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-amber-50">
      <header className="bg-white border-b border-amber-100 px-4 py-4">
        <div className="max-w-lg mx-auto flex items-center gap-2">
          <span className="text-2xl">🐾</span>
          <span className="font-bold text-gray-900 text-lg">Pawday Grooming</span>
        </div>
      </header>
      <main className="max-w-lg mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
