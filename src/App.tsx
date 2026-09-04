function App() {
  return (
    <main>
      <header className="text-sm flex justify-between items-center p-4 border-b border-zinc-300">
        <div className="flex items-center gap-4">
          <span className="font-medium">NBT Lens</span>
          <span className="text-zinc-600">level.dat · 2.4 MB</span>
        </div>

        <button className="bg-white py-2 px-4 rounded-lg border border-zinc-300 hover:bg-zinc-100">
          Open file
        </button>
      </header>
    </main>
  );
}

export default App;
