
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f8f7f2] text-[#183b32]">

      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-6">
        <h1 className="text-2xl font-bold">
          🎁 Secret Santa, Sorted
        </h1>

        <div className="flex items-center gap-3">

          <Link
            href="/organizer"
            className="rounded-full border border-[#183b32] px-5 py-3 font-semibold"
          >
            Organizer Access
          </Link>

          <Link
            href="/create"
            className="rounded-full bg-[#183b32] px-6 py-3 text-white"
          >
            Get Started
          </Link>

        </div>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto flex max-w-6xl flex-col items-center px-6 py-28 text-center">

        <p className="mb-6 rounded-full bg-[#e5eee8] px-5 py-2 text-sm">
          ✨ Make gifting magical this Christmas
        </p>

        <h2 className="max-w-4xl text-5xl font-bold leading-tight md:text-7xl">
          Secret Santa,
          <span className="text-[#b65b45]"> Sorted.</span>
        </h2>

        <p className="mt-8 max-w-2xl text-lg leading-8 text-gray-600">
          Organize your gift exchange effortlessly.
          Smart assignments, private wishlists and
          stress-free gifting for everyone.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4">

          <Link
            href="/create"
            className="rounded-full bg-[#183b32] px-8 py-4 font-semibold text-white"
          >
            Create an Exchange →
          </Link>

          <Link
            href="/join"
            className="rounded-full border border-[#183b32] px-8 py-4 font-semibold"
          >
            Join an Exchange
          </Link>

          <Link
            href="/reveal"
            className="rounded-full border border-[#b65b45] px-8 py-4 font-semibold text-[#b65b45]"
          >
            🎁 Reveal My Secret Santa
          </Link>

          <Link
            href="/organizer"
            className="rounded-full border border-[#183b32] px-8 py-4 font-semibold"
          >
            🔐 Organizer Access
          </Link>

        </div>
      </section>

      {/* Features */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-6 pb-24">

        <h3 className="mb-12 text-center text-3xl font-bold">
          Everything your gift exchange needs
        </h3>

        <div className="grid gap-6 md:grid-cols-3">

          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <div className="text-4xl">🎲</div>
            <h4 className="mt-5 text-xl font-bold">
              Smart Matching
            </h4>
            <p className="mt-3 text-gray-600">
              Fair assignments that respect everyone's
              restrictions and preferences.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <div className="text-4xl">🔒</div>
            <h4 className="mt-5 text-xl font-bold">
              Private Wishlists
            </h4>
            <p className="mt-3 text-gray-600">
              Keep gift preferences private and
              reveal only what each person needs.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <div className="text-4xl">🎄</div>
            <h4 className="mt-5 text-xl font-bold">
              Easy Organization
            </h4>
            <p className="mt-3 text-gray-600">
              Manage budgets, participants and
              last-minute changes in one place.
            </p>
          </div>

        </div>
      </section>

      <footer className="border-t border-gray-200 py-8 text-center text-sm text-gray-500">
        Made with ❤️ for the joy of giving.
      </footer>

    </main>
  );
}
