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
        <div className="border-t py-12 text-muted-foreground">
          Newsletter content segregated.
        </div>
      </main>
    </div>
  );
}