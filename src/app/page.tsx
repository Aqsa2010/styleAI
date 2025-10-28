import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { SetupForm } from '@/components/setup-form';
import { Header } from '@/components/header';

export default function SetupPage() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'setup-hero');

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-12">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-center md:text-left">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight font-headline">
              Your Closet + AI = Perfect Look
            </h1>
            <p className="text-lg text-muted-foreground">
              Get ready in 5 minutes! Upload your photos to get started with your personal AI stylist.
            </p>
            <SetupForm />
          </div>
          <div className="hidden md:block">
            {heroImage && (
              <Image
                src={heroImage.imageUrl}
                alt={heroImage.description}
                width={600}
                height={800}
                className="rounded-xl shadow-2xl object-cover aspect-[3/4]"
                data-ai-hint={heroImage.imageHint}
                priority
              />
            )}
          </div>
        </div>
      </main>
      <footer className="text-center py-4 text-sm text-muted-foreground">
        <p>StyleAI - Dress Smart, Look Stunning</p>
      </footer>
    </div>
  );
}
