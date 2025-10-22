import BranchSplit from '@/components/BranchSplit';

export default function Page() {
  return (
    <main className="min-h-screen flex flex-col">
      <header className="p-4 md:p-6 flex items-center gap-3">
        <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-500 to-pink-500" aria-hidden />
        <h1 className="text-lg md:text-2xl font-semibold">Quantum Branches</h1>
        <span className="ml-auto text-xs text-gray-400">Explore parallel outcomes</span>
      </header>
      <section className="flex-1">
        <BranchSplit />
      </section>
      <footer className="p-4 text-xs text-gray-500 text-center">Made with Next.js • Parallel timelines for your choices</footer>
    </main>
  );
}
