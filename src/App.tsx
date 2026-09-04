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
          className="text-zinc-900 bg-zinc-50 py-2 px-4 border border-zinc-300 hover:bg-zinc-100"
        >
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
          <div>
            <div className="flex justify-between items-center text-[13px] border-b border-zinc-300 py-1">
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
