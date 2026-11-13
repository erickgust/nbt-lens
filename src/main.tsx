async function start() {
  if (import.meta.env.DEV) {
    const { scan } = await import("react-scan");
    scan({ enabled: true });
  }

  await import("./renderApp.tsx");
}

void start();
