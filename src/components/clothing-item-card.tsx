
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { handleBackgroundRemoval } from "@/app/actions";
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
  const [processedImageUrl, setProcessedImageUrl] = useState<string | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    let isMounted = true;

    const processImage = async () => {
      try {
        const dataUri = await fileToDataUri(file);
        if (!isMounted) return;
        setOriginalImageUrl(dataUri);

        const result = await handleBackgroundRemoval(dataUri);
        if (!isMounted) return;
        
        if (result.success && result.data?.clothingPhotoWithoutBackgroundDataUri) {
          setProcessedImageUrl(result.data.clothingPhotoWithoutBackgroundDataUri);
          setStatus("success");
        } else {
          throw new Error(result.error || "AI processing failed.");
        }
      } catch (err) {
        if (!isMounted) return;
        setStatus("error");
        const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
        console.error("Error processing image:", errorMessage);
        toast({
          variant: "destructive",
          title: "Processing Error",
          description: `Could not remove background for ${file.name}. Please try another image.`,
        });
      }
    };

    processImage();

    return () => {
      isMounted = false;
      // Clean up object URLs if they were used
      if (originalImageUrl) URL.revokeObjectURL(originalImageUrl);
      if (processedImageUrl) URL.revokeObjectURL(processedImageUrl);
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
        {originalImageUrl && (
            <Image src={originalImageUrl} alt={file.name} fill className="object-contain" />
        )}
         <div className="absolute inset-0 bg-destructive/80 flex flex-col items-center justify-center p-2 text-center">
            <AlertTriangle className="w-8 h-8 text-destructive-foreground mb-2" />
            <p className="text-xs font-semibold text-destructive-foreground">Processing Failed</p>
        </div>
      </div>
    );
  }

  return (
    <div className="aspect-square relative group overflow-hidden rounded-lg shadow-lg bg-white">
      {processedImageUrl ? (
        <Image src={processedImageUrl} alt={`Processed ${file.name}`} fill className="object-contain p-2" />
      ) : originalImageUrl ? (
         <Image src={originalImageUrl} alt={`Original ${file.name}`} fill className="object-contain p-2" />
      ) : null}
       <div className="absolute top-2 right-2 bg-primary/80 text-primary-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Sparkles className="w-4 h-4" />
      </div>
    </div>
  );
}
