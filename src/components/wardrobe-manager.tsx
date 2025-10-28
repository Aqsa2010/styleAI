
"use client";

import { useRef, useState, useTransition, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shirt, Footprints, Gem, PersonStanding, Briefcase, Snowflake, PartyPopper, Coffee, Feather, Wand2, PlusCircle } from "lucide-react";
import { ClothingItemCard } from "./clothing-item-card";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "./ui/button";
import { useToast } from "@/hooks/use-toast";
import { handleVirtualStyling } from "@/app/actions";
import type { ApplyVirtualStylingOutput } from "@/ai/ai-virtual-styling";
import { StyledOutput } from "./styled-output";
import { Loader2 } from "lucide-react";

type ClothingItem = {
  id: string;
  file: File;
  dataUri: string | null;
};

type Category = {
  name: string;
  icon: ReactNode;
  items: ClothingItem[];
};

const initialCategories: Category[] = [
  { name: "Tops", icon: <Shirt />, items: [] },
  { name: "Bottoms", icon: <Feather />, items: [] },
  { name: "Dresses", icon: <PersonStanding />, items: [] },
  { name: "Ethnic Wear", icon: <Feather />, items: [] },
  { name: "Party Wear", icon: <PartyPopper />, items: [] },
  { name: "Casual", icon: <Coffee />, items: [] },
  { name: "Formal", icon: <Briefcase />, items: [] },
  { name: "Winter", icon: <Snowflake />, items: [] },
  { name: "Footwear", icon: <Footprints />, items: [] },
  { name: "Accessories", icon: <Gem />, items: [] },
  { name: "Hijab", icon: <div className="w-6 h-6 i-ph-dupatta-bold" />, items: [] },
];

const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

export function WardrobeManager() {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [activeTab, setActiveTab] = useState(initialCategories[0].name);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, startUploading] = useTransition();
  const [isStyling, setIsStyling] = useState(false);
  const [styledResult, setStyledResult] = useState<ApplyVirtualStylingOutput | null>(null);

  const [occasion, setOccasion] = useState("");
  const [fullBodyPhotoDataUri, setFullBodyPhotoDataUri] = useState<string | null>(null);
  const [handPhotoDataUri, setHandPhotoDataUri] = useState<string | null>(null);

  const { toast } = useToast();

  useEffect(() => {
    setOccasion(sessionStorage.getItem("occasion") || "");
    setFullBodyPhotoDataUri(sessionStorage.getItem("fullBodyPhotoDataUri"));
    setHandPhotoDataUri(sessionStorage.getItem("handPhotoDataUri"));
  }, []);


  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    startUploading(async () => {
        const newItems: ClothingItem[] = [];
        for (const file of Array.from(files)) {
            const dataUri = await fileToDataUri(file);
            newItems.push({
                id: `${file.name}-${Date.now()}`,
                file,
                dataUri: dataUri,
            });
        }

        setCategories(prevCategories => 
            prevCategories.map(cat => {
            if (cat.name === activeTab) {
                return { ...cat, items: [...cat.items, ...newItems] };
            }
            return cat;
            })
        );
    });
    
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleGetReady = async () => {
    if (!fullBodyPhotoDataUri || !handPhotoDataUri) {
        toast({
            variant: "destructive",
            title: "Missing Photos",
            description: "Please go back to setup and upload your photos.",
        });
        return;
    }

    setIsStyling(true);
    setStyledResult(null);

    try {
        const result = await handleVirtualStyling({
            fullBodyPhotoDataUri: fullBodyPhotoDataUri,
            handPhotoDataUri: handPhotoDataUri,
            occasion: occasion,
        });

        if (result.success && result.data) {
            setStyledResult(result.data);
            // Clear photos from session storage after use
            sessionStorage.removeItem("fullBodyPhotoDataUri");
            sessionStorage.removeItem("handPhotoDataUri");
            sessionStorage.removeItem("occasion");
        } else {
            throw new Error(result.error || "Failed to generate style.");
        }
    } catch (error) {
        console.error("Virtual styling failed:", error);
        toast({
            variant: "destructive",
            title: "Styling Failed",
            description: "Could not generate your look. Please try again.",
        });
    } finally {
        setIsStyling(false);
    }
  };

  if (isStyling) {
    return (
        <div className="flex flex-col items-center justify-center text-center p-8 space-y-4">
            <Wand2 className="w-16 h-16 text-primary animate-pulse" />
            <h2 className="text-2xl font-bold font-headline">Creating your look...</h2>
            <p className="text-muted-foreground">Our AI is picking the best combination and applying virtual makeup.</p>
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }

  if (styledResult) {
      return (
          <StyledOutput 
              occasion={occasion}
              result={styledResult}
              onTryAnother={() => setStyledResult(null)}
          />
      );
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold font-headline">My Virtual Wardrobe</h2>
        <p className="text-muted-foreground">Upload your clothes and accessories. When you're ready, let our AI style you!</p>
      </div>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 md:grid-cols-6 lg:grid-cols-11">
          {categories.map((category) => (
            <TabsTrigger 
              key={category.name} 
              value={category.name} 
              className="flex flex-col sm:flex-row gap-2 relative"
              disabled={isUploading}
              >
              {category.icon}
              <span className="hidden sm:inline">{category.name}</span>
              {category.items.length > 0 && (
                <Badge variant="secondary" className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0">
                  {category.items.length}
                </Badge>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
        {categories.map((category) => (
          <TabsContent key={category.name} value={category.name}>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {category.items.map((item) => (
                <ClothingItemCard key={item.id} file={item.file} />
              ))}
               <button onClick={handleUploadClick} className="aspect-square border-2 border-dashed rounded-lg flex flex-col items-center justify-center text-muted-foreground hover:bg-accent/50 transition-colors">
                  <PlusCircle className="w-10 h-10 mb-2" />
                  <span className="text-sm font-medium text-center">Add to {category.name}</span>
              </button>
            </div>
          </TabsContent>
        ))}
      </Tabs>
      <div className="flex justify-center pt-4">
        <Button size="lg" onClick={handleGetReady} disabled={isUploading || isStyling}>
            <Wand2 className="mr-2 h-5 w-5" />
            Get Ready with AI
        </Button>
      </div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*"
        multiple
        disabled={isUploading}
      />
    </div>
  );
}
