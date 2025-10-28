
"use client";

import { useRef, useState, useTransition } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Shirt, Footprints, Gem, PersonStanding, Briefcase, Snowflake, PartyPopper, Coffee, Feather, UploadCloud, PlusCircle } from "lucide-react";
import { ClothingItemCard } from "./clothing-item-card";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";

type ClothingItem = {
  id: string;
  file: File;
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

export function WardrobeManager() {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [activeTab, setActiveTab] = useState(initialCategories[0].name);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    startTransition(() => {
      setCategories(prevCategories => 
        prevCategories.map(cat => {
          if (cat.name === activeTab) {
            const newItems = Array.from(files).map(file => ({
              id: `${file.name}-${Date.now()}`,
              file,
            }));
            return { ...cat, items: [...cat.items, ...newItems] };
          }
          return cat;
        })
      );
    });
    
    // Reset file input
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold font-headline">My Wardrobe</h2>
        <p className="text-muted-foreground">Upload your clothes and accessories to get started.</p>
      </div>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 md:grid-cols-6 lg:grid-cols-11">
          {categories.map((category) => (
            <TabsTrigger key={category.name} value={category.name} className="flex flex-col sm:flex-row gap-2 relative">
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
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mt-4">
              {category.items.map((item) => (
                <ClothingItemCard key={item.id} file={item.file} />
              ))}
               <button
                onClick={handleUploadClick}
                disabled={isPending}
                className="aspect-square border-2 border-dashed rounded-lg flex flex-col items-center justify-center text-muted-foreground hover:bg-accent/50 hover:border-accent transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                aria-label={`Add item to ${category.name}`}
              >
                <PlusCircle className="w-10 h-10 mb-2"/>
                <span className="text-sm font-medium">Add Item</span>
              </button>
            </div>
          </TabsContent>
        ))}
      </Tabs>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*"
        multiple
      />
    </div>
  );
}
