"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Wand2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StyledOutput } from "./styled-output";

export function StyleGenerator() {
  const [occasion, setOccasion] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [showOutput, setShowOutput] = useState(false);

  const handleGenerate = () => {
    if (!occasion) return;
    setIsGenerating(true);
    setShowOutput(false);
    // Simulate AI processing time
    setTimeout(() => {
      setIsGenerating(false);
      setShowOutput(true);
    }, 2000);
  };
  
  const handleTryAnother = () => {
    setShowOutput(false);
    setOccasion("");
  }

  if (showOutput) {
    return <StyledOutput occasion={occasion} onTryAnother={handleTryAnother} />;
  }

  return (
    <Card className="max-w-2xl mx-auto shadow-xl">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-bold font-headline">Ready for anything?</CardTitle>
        <CardDescription>Tell us the occasion, and we'll create the perfect look for you.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            type="text"
            placeholder="e.g., Wedding, Interview, Date Night..."
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            className="text-center sm:text-left text-lg h-12"
            disabled={isGenerating}
          />
          <Button size="lg" onClick={handleGenerate} disabled={isGenerating || !occasion} className="h-12 text-lg">
            <Wand2 className="mr-2 h-5 w-5" />
            {isGenerating ? "Styling you..." : "Get Ready with AI"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function StyledOutput({ occasion, onTryAnother }: { occasion: string, onTryAnother: () => void }) {
    return (
        <Card className="max-w-2xl mx-auto shadow-xl overflow-hidden">
            <CardHeader className="text-center bg-muted">
                <p className="text-sm font-medium text-primary">YOUR AI STYLED LOOK FOR</p>
                <CardTitle className="text-3xl font-bold font-headline uppercase tracking-wider">{occasion}</CardTitle>
            </CardHeader>
            <CardContent className="p-4 md:p-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <div className="aspect-[3/4] bg-gray-200 rounded-lg flex items-center justify-center">
                        <p>Styled Body Photo</p>
                    </div>
                    <div className="space-y-4">
                        <div className="aspect-square bg-gray-200 rounded-lg flex items-center justify-center">
                            <p>Styled Hand Photo</p>
                        </div>
                        <div className="p-4 bg-secondary rounded-lg">
                            <h4 className="font-semibold mb-2">Suggested Hairstyle</h4>
                            <p className="text-sm text-secondary-foreground">Elegant Updo</p>
                        </div>
                    </div>
                </div>
            </CardContent>
            <div className="p-4 bg-muted/50 grid grid-cols-2 lg:grid-cols-4 gap-2">
                <Button variant="outline">Save Look</Button>
                <Button onClick={onTryAnother}>Try Another Look</Button>
                <Button variant="outline">Improve Style</Button>
                <Button variant="outline">Share</Button>
            </div>
        </Card>
    )
}
