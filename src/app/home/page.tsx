
"use client"
import { Header } from "@/components/header";
import { WardrobeManager } from "@/components/wardrobe-manager";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 space-y-12">
        <WardrobeManager />
      </main>
      <footer className="text-center py-4 text-sm text-muted-foreground">
        <p>StyleAI - Dress Smart, Look Stunning</p>
      </footer>
    </div>
  );
}
