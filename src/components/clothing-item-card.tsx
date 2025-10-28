
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ClothingItemCardProps {
  file: File;
}

const fileToDataUri = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export function ClothingItemCard({ file }: ClothingItemCardProps) {
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    let isMounted = true;

    const loadImage = async () => {
      try {
        const dataUri = await fileToDataUri(file);
        if (!isMounted) return;
        setImageUrl(dataUri);
        setStatus("success");
      } catch (err) {
        if (!isMounted) return;
        setStatus("error");
        const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
        console.error("Error loading image:", errorMessage);
        toast({
          variant: "destructive",
          title: "Loading Error",
          description: `Could not load image ${file.name}.`,
        });
      }
    };

    loadImage();

    return () => {
      isMounted = false;
      // Clean up object URLs if they were used
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [file, toast]);

  if (status === "loading") {
    return (
      <div className="aspect-square relative group overflow-hidden rounded-lg shadow-sm">
        <Skeleton className="w-full h-full" />
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-white animate-pulse" />
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="aspect-square relative group overflow-hidden rounded-lg shadow-sm border-2 border-destructive">
        {imageUrl && (
            <Image src={imageUrl} alt={file.name} fill className="object-contain" />
        )}
         <div className="absolute inset-0 bg-destructive/80 flex flex-col items-center justify-center p-2 text-center">
            <AlertTriangle className="w-8 h-8 text-destructive-foreground mb-2" />
            <p className="text-xs font-semibold text-destructive-foreground">Loading Failed</p>
        </div>
      </div>
    );
  }

  return (
    <div className="aspect-square relative group overflow-hidden rounded-lg shadow-lg bg-white">
      {imageUrl ? (
        <Image src={imageUrl} alt={`Image of ${file.name}`} fill className="object-contain p-2" />
      ) : null}
       <div className="absolute top-2 right-2 bg-primary/80 text-primary-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Sparkles className="w-4 h-4" />
      </div>
    </div>
  );
}
