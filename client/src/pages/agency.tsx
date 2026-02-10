import { TopNav } from "./home";

export default function AgencyPage() {
  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-6xl px-4 py-24">
        <h1 className="font-serif text-4xl tracking-tight sm:text-6xl mb-12">AI Agency</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mb-24">
          Packaged services designed to help small teams ship AI-powered products.
        </p>
        <div className="border-t py-12 text-muted-foreground">
          Agency services segregated.
        </div>
      </main>
    </div>
  );
}