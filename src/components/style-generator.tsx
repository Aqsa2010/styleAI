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
