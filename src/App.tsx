import { FileUp, SearchIcon } from "lucide-react";
import TagButton from "./components/TagButton";

function App() {
  return (
    <div className="text-sm text-zinc-600 flex flex-col flex-1">
      <header className="flex justify-between items-center p-4 border-b border-zinc-300">
        <div className="flex items-center gap-4">
          <h1 className="font-medium text-zinc-900">NBT Lens</h1>
          <span>level.dat · 2.4 MB</span>
        </div>

        <button
          type="button"
          className="text-zinc-900 bg-zinc-50 rounded-lg py-2 px-4 border border-zinc-300 hover:bg-zinc-100"
        >
          <FileUp className="size-4 inline-block mr-2" aria-hidden="true" />
          Open file
        </button>
      </header>

      <div className="flex-1 flex">
        <main
          aria-labelledby="tags-heading"
          className="flex-4 border-r border-zinc-300 p-4"
        >
          <h2 id="tags-heading" className="sr-only">
            NBT tags
          </h2>

          <div className="relative mb-4">
            <SearchIcon
              className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="search" className="sr-only">
              Search tags
            </label>
            <input
              type="text"
              id="search"
              placeholder="Search keys, values, or paths…"
              className="w-full rounded-lg border border-zinc-300 pl-9 pr-20 py-2 text-sm focus:outline-none focus:ring bg-zinc-50 focus:ring-zinc-400"
            />

            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500">
              ⌘ K
            </span>
          </div>

          <div>
            <div className="flex justify-between items-center text-[13px] border-b border-zinc-300 pb-2">
              <span>2,841 tags</span>
              <span>Parsed locally in 42 ms</span>
            </div>

            <ul aria-labelledby="tags-heading">
              <li>
                <TagButton
                  name="Data"
                  tagType="Compound"
                  value="18 children"
                  depth={0}
                  expanded
                />
                <ul>
                  <li>
                    <TagButton
                      name="Player"
                      tagType="Compound"
                      value="42 children"
                      depth={1}
                      expanded
                    />
                    <ul>
                      <li>
                        <TagButton
                          name="Pos"
                          tagType="List"
                          value="[3 doubles]"
                          depth={2}
                        />
                      </li>
                      <li>
                        <TagButton
                          name="Inventory"
                          tagType="List"
                          value="36 compounds"
                          depth={2}
                          expanded={false}
                        />
                      </li>
                      <li>
                        <TagButton
                          name="Health"
                          tagType="Float"
                          value="20.0"
                          depth={2}
                        />
                      </li>
                    </ul>
                  </li>
                  <li>
                    <TagButton
                      name="WorldGenSettings"
                      tagType="Compound"
                      value="7 children"
                      depth={1}
                      expanded={false}
                    />
                  </li>
                  <li>
                    <TagButton
                      name="LevelName"
                      tagType="String"
                      value="New World"
                      depth={1}
                    />
                  </li>
                  <li>
                    <TagButton
                      name="GameType"
                      tagType="Int"
                      value="1"
                      depth={1}
                    />
                  </li>
                </ul>
              </li>
            </ul>
          </div>
        </main>

        <aside
          aria-labelledby="details-heading"
          className="flex-3 p-5 bg-zinc-300/50"
        >
          <h2
            id="details-heading"
            className="font-medium mb-1 text-base text-zinc-900"
          >
            Data
          </h2>
          <p className="text-zinc-600 text-xs font-mono">root.Data</p>

          <dl className="mt-6 grid grid-cols-[80px_1fr] gap-3 text-[13px]">
            <dt>Type</dt>
            <dd className="font-mono text-zinc-900">Compound</dd>
            <dt>Value</dt>
            <dd className="font-mono text-zinc-900">18 children</dd>
            <dt>Size</dt>
            <dd className="font-mono text-zinc-900">2.1 MB</dd>
          </dl>

          <div>
            <h3 className="text-[13px] font-medium text-zinc-900">
              Relative size
            </h3>
            <div className="mt-2 text-xs">
              <div className="grid grid-cols-[70px_1fr_40px] gap-2 items-center leading-loose my-2">
                <span>Inventory</span>
                <div className="w-full bg-zinc-200 rounded-full h-1.5">
                  <span
                    className="block h-full bg-zinc-400 rounded-full w-(--meter)"
                    style={{ "--meter": "72%" } as React.CSSProperties}
                  />
                </div>
                <output className="font-mono text-zinc-900 text-right">
                  72%
                </output>
              </div>
              <div className="grid grid-cols-[70px_1fr_40px] gap-2 items-center leading-loose my-2">
                <span>Attributes</span>
                <div className="w-full bg-zinc-200 rounded-full h-1.5">
                  <span
                    className="block h-full bg-zinc-400 rounded-full w-(--meter)"
                    style={{ "--meter": "18%" } as React.CSSProperties}
                  />
                </div>
                <output className="font-mono text-zinc-900 text-right">
                  18%
                </output>
              </div>
              <div className="grid grid-cols-[70px_1fr_40px] gap-2 items-center leading-loose my-2">
                <span>Other</span>
                <div className="w-full bg-zinc-200 rounded-full h-1.5">
                  <span
                    className="block h-full bg-zinc-400 rounded-full w-(--meter)"
                    style={{ "--meter": "10%" } as React.CSSProperties}
                  />
                </div>
                <output className="font-mono text-zinc-900 text-right">
                  10%
                </output>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default App;
