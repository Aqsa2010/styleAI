
import { SetupForm } from "@/components/setup-form";
import { Header } from "@/components/header";

export default function SetupPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 space-y-8">
        <div className="text-center">
            <h1 className="text-4xl font-bold font-headline tracking-tight">Get Ready in Minutes</h1>
            <p className="text-muted-foreground mt-2">Upload your photos and tell us the occasion. Our AI will handle the rest.</p>
        </div>
        <SetupForm />
      </main>
      <footer className="text-center py-4 text-sm text-muted-foreground">
        <p>StyleAI - Your Personal AI Stylist</p>
      </footer>
    </div>
  );
}
