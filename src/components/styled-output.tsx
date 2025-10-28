
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { OutfitRecommendationOutput } from "@/ai/ai-occasion-based-outfit-recommendation";
import Image from "next/image";
import { Skeleton } from "./ui/skeleton";

interface StyledOutputProps {
  occasion: string;
  onTryAnother: () => void;
  result: OutfitRecommendationOutput;
}

export function StyledOutput({ occasion, onTryAnother, result }: StyledOutputProps) {
    return (
        <Card className="max-w-4xl mx-auto shadow-xl overflow-hidden">
            <CardHeader className="text-center bg-muted">
                <p className="text-sm font-medium text-primary">YOUR AI STYLED LOOK FOR</p>
                <CardTitle className="text-3xl font-bold font-headline uppercase tracking-wider">{occasion}</CardTitle>
            </CardHeader>
            <CardContent className="p-4 md:p-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    <div className="aspect-[3/4] bg-gray-200 rounded-lg flex items-center justify-center relative shadow-lg">
                        {result.styledPhotoDataUri ? (
                            <Image src={result.styledPhotoDataUri} alt={`Styled look for ${occasion}`} fill className="object-cover rounded-lg" />
                        ) : (
                           <Skeleton className="w-full h-full" />
                        )}
                    </div>
                    <div className="space-y-4">
                        <div className="p-4 bg-secondary/50 rounded-lg border border-secondary">
                            <h4 className="font-semibold mb-2 text-secondary-foreground">Stylist's Notes</h4>
                            <p className="text-sm text-secondary-foreground whitespace-pre-wrap">{result.recommendation}</p>
                        </div>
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
