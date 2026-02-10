import { TopNav } from "./home";

export default function NewsletterPage() {
  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-6xl px-4 py-24">
        <h1 className="font-serif text-4xl tracking-tight sm:text-6xl mb-12">Newsletter</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mb-24">
          Field reports, research, and mental models. A chronological log of building in public.
        </p>
        {/* We'll move the newsletter list here in a future step */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-y py-12 mb-24">
          <div>
            <h3 className="font-serif text-2xl mb-2">Join the field reports</h3>
            <p className="text-muted-foreground">Weekly insights on AI, strategy, and engineering.</p>
          </div>
          <div className="flex gap-2">
            <input
              type="email"
              placeholder="email@example.com"
              className="h-10 w-64 rounded-md border bg-transparent px-3 text-sm outline-none focus:ring-1 focus:ring-primary"
            />
            <button className="h-10 rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
              Subscribe
            </button>
          </div>
        </div>
        <div className="py-12 text-muted-foreground">
          Newsletter content segregated.
        </div>
      </main>
    </div>
  );
}