import { ChevronDown } from "lucide-react";

function App() {
  return (
    <div className="text-sm text-zinc-600 flex flex-col flex-1">
      <header className="flex justify-between items-center p-4 border-b border-zinc-300">
        <div className="flex items-center gap-4">
          <h1 className="font-medium text-zinc-900">NBT Lens</h1>
          <span>level.dat · 2.4 MB</span>
        </div>

        <button type="button" className="text-zinc-900 bg-zinc-50 py-2 px-4 border border-zinc-300 hover:bg-zinc-100">
          Open file
        </button>
      </header>

      <div className="flex-1 flex">
        <main aria-labelledby="tags-heading" className="flex-4 border-r border-zinc-300 p-4">
          <h2 id="tags-heading" className="sr-only">NBT tags</h2>
          <div>
            <div className="flex justify-between items-center text-[13px] border-b border-zinc-300 py-1">
              <span>2,841 tags</span>
              <span>Parsed locally in 42 ms</span>
            </div>

            <ul aria-labelledby="tags-heading">
              <li>
                <button
                  type="button"
                  className="grid w-full grid-cols-[minmax(0,1fr)_90px_110px] text-start h-10 items-center px-2 gap-2 border-b border-zinc-300 hover:bg-zinc-100 pl-[calc(0.5rem+var(--depth)*1rem)]"
                  style={{ "--depth": 0 } as React.CSSProperties}
                >
                  <span className="text-zinc-900 font-medium mt-0.5 grid grid-cols-[1rem_1fr] gap-2 items-center">
                    <ChevronDown aria-hidden="true" className="size-4 inline-block" />
                    <span className="col-start-2">Data</span>
                  </span>
                  <span className="font-mono text-xs mt-1">Compound</span>
                  <span className="font-mono text-xs mt-1">18 children</span>
                </button>
                <ul>
                  <li>
                    <button
                      type="button"
                      className="grid w-full grid-cols-[minmax(0,1fr)_90px_110px] text-start h-10 items-center px-2 gap-2 border-b border-zinc-300 hover:bg-zinc-100 pl-[calc(0.5rem+var(--depth)*1rem)]"
                      style={{ "--depth": 1 } as React.CSSProperties}
                    >
                      <span className="text-zinc-900 font-medium mt-0.5 grid grid-cols-[1rem_1fr] gap-2 items-center">
                        <ChevronDown aria-hidden="true" className="size-4 inline-block" />
                        <span className="col-start-2">Player</span>
                      </span>
                      <span className="font-mono text-xs mt-1">Compound</span>
                      <span className="font-mono text-xs mt-1">42 children</span>
                    </button>
                    <ul>
                      <li>
                        <button
                          type="button"
                          className="grid w-full grid-cols-[minmax(0,1fr)_90px_110px] text-start h-10 items-center px-2 gap-2 border-b border-zinc-300 hover:bg-zinc-100 pl-[calc(0.5rem+var(--depth)*1rem)]"
                          style={{ "--depth": 2 } as React.CSSProperties}
                        >
                          <span className="text-zinc-900 font-medium mt-0.5 grid grid-cols-[1rem_1fr] gap-2 items-center">
                            <span className="col-start-2">Pos</span>
                          </span>
                          <span className="font-mono text-xs mt-1">List</span>
                          <span className="font-mono text-xs mt-1">[3 doubles]</span>
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          className="grid w-full grid-cols-[minmax(0,1fr)_90px_110px] text-start h-10 items-center px-2 gap-2 border-b border-zinc-300 hover:bg-zinc-100 pl-[calc(0.5rem+var(--depth)*1rem)]"
                          style={{ "--depth": 2 } as React.CSSProperties}
                        >
                          <span className="text-zinc-900 font-medium mt-0.5 grid grid-cols-[1rem_1fr] gap-2 items-center">
                            <ChevronDown aria-hidden="true" className="size-4 inline-block -rotate-90" />
                            <span className="col-start-2">Inventory</span>
                          </span>
                          <span className="font-mono text-xs mt-1">List</span>
                          <span className="font-mono text-xs mt-1">36 compounds</span>
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          className="grid w-full grid-cols-[minmax(0,1fr)_90px_110px] text-start h-10 items-center px-2 gap-2 border-b border-zinc-300 hover:bg-zinc-100 pl-[calc(0.5rem+var(--depth)*1rem)]"
                          style={{ "--depth": 2 } as React.CSSProperties}
                        >
                          <span className="text-zinc-900 font-medium mt-0.5 grid grid-cols-[1rem_1fr] gap-2 items-center">
                            <span className="col-start-2">Health</span>
                          </span>
                          <span className="font-mono text-xs mt-1">Float</span>
                          <span className="font-mono text-xs mt-1">20.0</span>
                        </button>
                      </li>
                    </ul>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="grid w-full grid-cols-[minmax(0,1fr)_90px_110px] text-start h-10 items-center px-2 gap-2 border-b border-zinc-300 hover:bg-zinc-100 pl-[calc(0.5rem+var(--depth)*1rem)]"
                      style={{ "--depth": 1 } as React.CSSProperties}
                    >
                      <span className="text-zinc-900 font-medium mt-0.5 grid grid-cols-[1rem_1fr] gap-2 items-center">
                        <ChevronDown aria-hidden="true" className="size-4 inline-block -rotate-90" />
                        <span className="col-start-2">WorldGenSettings</span>
                      </span>
                      <span className="font-mono text-xs mt-1">Compound</span>
                      <span className="font-mono text-xs mt-1">7 children</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="grid w-full grid-cols-[minmax(0,1fr)_90px_110px] text-start h-10 items-center px-2 gap-2 border-b border-zinc-300 hover:bg-zinc-100 pl-[calc(0.5rem+var(--depth)*1rem)]"
                      style={{ "--depth": 1 } as React.CSSProperties}
                    >
                      <span className="text-zinc-900 font-medium mt-0.5 grid grid-cols-[1rem_1fr] gap-2 items-center">
                        <span className="col-start-2">LevelName</span>
                      </span>
                      <span className="font-mono text-xs mt-1">String</span>
                      <span className="font-mono text-xs mt-1">New World</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="grid w-full grid-cols-[minmax(0,1fr)_90px_110px] text-start h-10 items-center px-2 gap-2 border-b border-zinc-300 hover:bg-zinc-100 pl-[calc(0.5rem+var(--depth)*1rem)]"
                      style={{ "--depth": 1 } as React.CSSProperties}
                    >
                      <span className="text-zinc-900 font-medium mt-0.5 grid grid-cols-[1rem_1fr] gap-2 items-center">
                        <span className="col-start-2">GameType</span>
                      </span>
                      <span className="font-mono text-xs mt-1">Int</span>
                      <span className="font-mono text-xs mt-1">1</span>
                    </button>
                  </li>
                </ul>
              </li>
            </ul>
          </div>
        </main>

        <aside aria-labelledby="details-heading" className="flex-3">
          <h2 id="details-heading" className="text-lg font-medium mb-4">Details</h2>
          <p className="text-zinc-600">
            This is where the details of the selected NBT tag will be displayed.
          </p>
        </aside>
      </div>
    </div>
  );
}

export default App;
