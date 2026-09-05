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

        <aside aria-labelledby="details-heading" className="flex-3">
          <h2 id="details-heading" className="text-lg font-medium mb-4">
            Details
          </h2>
          <p className="text-zinc-600">
            This is where the details of the selected NBT tag will be displayed.
          </p>
        </aside>
      </div>
    </div>
  );
}

export default App;
