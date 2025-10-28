
"use client";

import { useRef, useState, useTransition, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shirt, Footprints, Gem, PersonStanding, Briefcase, Snowflake, PartyPopper, Coffee, Feather, Wand2, PlusCircle } from "lucide-react";
import { ClothingItemCard } from "./clothing-item-card";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { useToast } from "@/hooks/use-toast";
import { handleVirtualStyling } from "@/app/actions";
import type { OutfitRecommendationOutput } from "@/ai/ai-occasion-based-outfit-recommendation";
import { StyledOutput } from "./styled-output";
import { Loader2 } from "lucide-react";
import { useAppState } from "@/context/AppStateContext";
import { useRouter } from "next/navigation";
import { Textarea } from "./ui/textarea";

type ClothingItem = {
  id: string;
  file: File;
  dataUri: string;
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
  const [styledResult, setStyledResult] = useState<OutfitRecommendationOutput | null>(null);
  const [occasion, setOccasion] = useState("");
  const [userDescription, setUserDescription] = useState("");

  const { appState, setAppState } = useAppState();
  const router = useRouter();

  const { toast } = useToast();

  useEffect(() => {
    if (!appState.fullBodyPhotoDataUri || !appState.handPhotoDataUri) {
        // If setup info is missing, redirect to setup page
        router.replace('/setup');
    }
  }, [appState, router]);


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
    if (!appState.fullBodyPhotoDataUri) {
        toast({
            variant: "destructive",
            title: "Missing Photos",
            description: "Please go back to setup and upload your photos.",
        });
        router.push('/setup');
        return;
    }
    if (!occasion) {
        toast({
            variant: "destructive",
            title: "Occasion Missing",
            description: "Please tell us the occasion before we get you ready.",
        });
        return;
    }
    
    const wardrobeHasItems = categories.some(cat => cat.items.length > 0);
    if (!wardrobeHasItems) {
        toast({
            variant: "destructive",
            title: "Empty Wardrobe",
            description: "Please upload some clothing items before we can style you.",
        });
        return;
    }

    setIsStyling(true);
    setStyledResult(null);

    const getItemsForCategory = (name: string) => categories.find(c => c.name === name)?.items.map(i => i.dataUri) || [];

    try {
        const result = await handleVirtualStyling({
            userPhoto: appState.fullBodyPhotoDataUri,
            occasion: occasion,
            userDescription: userDescription,
            tops: getItemsForCategory("Tops"),
            bottoms: getItemsForCategory("Bottoms"),
            dresses: getItemsForCategory("Dresses"),
            ethnicWear: getItemsForCategory("Ethnic Wear"),
            partyWear: getItemsForCategory("Party Wear"),
            casual: getItemsForCategory("Casual"),
            formal: getItemsForCategory("Formal"),
            winter: getItemsForCategory("Winter"),
            footwear: getItemsForCategory("Footwear"),
            accessories: getItemsForCategory("Accessories"),
            hijab: getItemsForCategory("Hijab"),
        });

        if (result.success && result.data) {
            setStyledResult(result.data);
            setAppState(prevState => ({
                ...prevState,
                occasion: occasion
            }));
        } else {
            throw new Error(result.error || "Failed to generate style.");
        }
    } catch (error) {
        let errorMessage = "Could not generate your look. Please try again.";
        if (error instanceof Error) {
            if (error.message.includes("429")) { // Check for rate limit error
                errorMessage = "You've made too many requests recently. The AI is taking a quick break. Please wait a moment and try again.";
            } else {
                errorMessage = error.message;
            }
        }
        
        toast({
            variant: "destructive",
            title: "Styling Failed",
            description: errorMessage,
        });
    } finally {
        setIsStyling(false);
    }
  };
  
  if (!appState.fullBodyPhotoDataUri) {
    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      );
  }

  if (isStyling) {
    return (
        <div className="flex flex-col items-center justify-center text-center p-8 space-y-4">
            <Wand2 className="w-16 h-16 text-primary animate-pulse" />
            <h2 className="text-2xl font-bold font-headline">Finding the perfect look...</h2>
            <p className="text-muted-foreground">Our AI is mixing and matching your wardrobe and applying virtual makeup.</p>
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }

  if (styledResult) {
      return (
          <StyledOutput 
              occasion={occasion}
              result={styledResult}
              onTryAnother={() => {
                setStyledResult(null);
                setOccasion("");
                setUserDescription("");
              }}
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
      <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
        <Input
            type="text"
            placeholder="What's the occasion?"
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            className="text-center sm:text-left text-lg h-12 max-w-xs"
            disabled={isUploading || isStyling}
          />
        <Textarea
            placeholder="Any style preferences? (e.g., 'elegant and classy', 'boho chic')"
            value={userDescription}
            onChange={(e) => setUserDescription(e.target.value)}
            className="text-center sm:text-left text-base max-w-xs"
            disabled={isUploading || isStyling}
          />
        <Button size="lg" onClick={handleGetReady} disabled={isUploading || isStyling || !occasion}>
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
