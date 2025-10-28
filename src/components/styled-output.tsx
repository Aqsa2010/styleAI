
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { OutfitRecommendationOutput } from "@/ai/ai-occasion-based-outfit-recommendation";
import Image from "next/image";
import { Gem, Footprints, Lipstick, Sparkles } from "lucide-react";

interface StyledOutputProps {
  occasion: string;
  onTryAnother: () => void;
  result: OutfitRecommendationOutput;
}

const SuggestionCard = ({ icon, title, children }: { icon: React.ReactNode, title: string, children: React.ReactNode }) => (
    <div className="p-4 bg-secondary/30 rounded-lg border border-secondary/50">
        <div className="flex items-center gap-3 mb-2">
            {icon}
            <h4 className="font-semibold text-secondary-foreground">{title}</h4>
        </div>
        <p className="text-sm text-secondary-foreground/90 whitespace-pre-wrap">{children}</p>
    </div>
);

export function StyledOutput({ occasion, onTryAnother, result }: StyledOutputProps) {
    return (
        <Card className="max-w-4xl mx-auto shadow-xl overflow-hidden">
            <CardHeader className="text-center bg-muted/80">
                <p className="text-sm font-medium text-primary">YOUR AI-CURATED LOOK FOR</p>
                <CardTitle className="text-3xl font-bold font-headline uppercase tracking-wider">{occasion}</CardTitle>
            </CardHeader>
            <CardContent className="p-4 md:p-6">
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                    {/* Recommended Outfit Images */}
                    <div className="space-y-4">
                        <h3 className="font-headline text-xl font-semibold text-center">Recommended Outfit</h3>
                        <Card className="overflow-hidden shadow-lg">
                           <CardContent className="p-4">
                                <div className="grid grid-cols-2 gap-4">
                                    {result.chosenItems.map((item, index) => (
                                        <div key={index} className="aspect-square relative group overflow-hidden rounded-lg bg-white shadow-md">
                                            <Image 
                                                src={item.dataUri} 
                                                alt={`Recommended ${item.category}`} 
                                                fill 
                                                className="object-contain p-2"
                                            />
                                            <div className="absolute bottom-0 w-full bg-black/50 text-white text-xs text-center py-1 capitalize">
                                                {item.category}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                           </CardContent>
                        </Card>
                    </div>

                    {/* Stylist Notes and Suggestions */}
                    <div className="space-y-4">
                         <SuggestionCard icon={<Sparkles className="w-5 h-5 text-primary" />} title="Stylist's Notes">
                            {result.recommendationReasoning}
                        </SuggestionCard>
                        <SuggestionCard icon={<Gem className="w-5 h-5 text-primary" />} title="Accessories">
                            {result.accessoriesSuggestion}
                        </SuggestionCard>
                        <SuggestionCard icon={<Footprints className="w-5 h-5 text-primary" />} title="Footwear">
                            {result.footwearSuggestion}
                        </SuggestionCard>
                        <SuggestionCard icon={<Lipstick className="w-5 h-5 text-primary" />} title="Makeup">
                            {result.makeupSuggestion}
                        </SuggestionCard>
                    </div>
                </div>
            </CardContent>
            <div className="p-4 bg-muted/50 grid grid-cols-2 lg:grid-cols-4 gap-2">
                <Button variant="outline">Save Look</Button>
                <Button onClick={onTryAnother}>Try Another Occasion</Button>
                <Button variant="outline">Improve Style</Button>
                <Button variant="outline">Share</Button>
            </div>
        </Card>
    )
}
