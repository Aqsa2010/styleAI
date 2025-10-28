
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ApplyVirtualStylingOutput } from "@/ai/ai-virtual-styling";
import Image from "next/image";
import { Skeleton } from "./ui/skeleton";

interface StyledOutputProps {
  occasion: string;
  onTryAnother: () => void;
  result: ApplyVirtualStylingOutput;
}

export function StyledOutput({ occasion, onTryAnother, result }: StyledOutputProps) {
    return (
        <Card className="max-w-2xl mx-auto shadow-xl overflow-hidden">
            <CardHeader className="text-center bg-muted">
                <p className="text-sm font-medium text-primary">YOUR AI STYLED LOOK FOR</p>
                <CardTitle className="text-3xl font-bold font-headline uppercase tracking-wider">{occasion}</CardTitle>
            </CardHeader>
            <CardContent className="p-4 md:p-6">
                 <div className="grid grid-cols-1 gap-4 items-center">
                    <div className="aspect-[3/4] bg-gray-200 rounded-lg flex items-center justify-center relative">
                        {result.styledPhotoDataUri ? (
                            <Image src={result.styledPhotoDataUri} alt={`Styled look for ${occasion}`} fill className="object-contain" />
                        ) : (
                           <Skeleton className="w-full h-full" />
                        )}
                    </div>
                    <div className="space-y-4">
                        <div className="p-4 bg-secondary rounded-lg">
                            <h4 className="font-semibold mb-2">Suggested Hairstyle</h4>
                            <p className="text-sm text-secondary-foreground">{result.suggestedHairstyle}</p>
                        </div>
                    </div>
                </div>
            </CardContent>
            <div className="p-4 bg-muted/50 grid grid-cols-2 lg:grid-cols-4 gap-2">
                <Button variant="outline">Save Look</Button>
                <Button onClick={onTryAnother}>Try Another Outfit</Button>
                <Button variant="outline">Improve Style</Button>
                <Button variant="outline">Share</Button>
            </div>
        </Card>
    )
}
