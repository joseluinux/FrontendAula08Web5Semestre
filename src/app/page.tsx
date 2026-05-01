import DateTimeViewer from "@/components/DateTimeViewer";

if (!process.env.NEXT_PUBLIC_API_BASE_URL && process.env.NODE_ENV === "production") {
  throw new Error("NEXT_PUBLIC_API_BASE_URL must be set in production");
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000";

export default function Home() {
  return (
    <main className="flex-1 flex items-center justify-center px-4 py-10 bg-zinc-50 dark:bg-black">
      <div className="w-full max-w-xl">
        <header className="mb-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            Consulta de Data e Hora
          </h1>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
            Frontend Next.js consumindo API REST em Express.js
          </p>
        </header>

        <DateTimeViewer apiBaseUrl={API_BASE_URL} />

        <footer className="mt-8 text-center text-xs text-neutral-500 dark:text-neutral-400">
          API:{" "}
          <code className="font-mono break-all">
            {API_BASE_URL}/api/datetime
          </code>
        </footer>
      </div>
    </main>
  );
}
