"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Wand2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StyledOutput } from "./styled-output";
import { handleVirtualStyling } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import type { ApplyVirtualStylingOutput } from "@/ai/ai-virtual-styling";

export function StyleGenerator() {
  const [occasion, setOccasion] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [output, setOutput] = useState<ApplyVirtualStylingOutput | null>(null);
  const [fullBodyPhoto, setFullBodyPhoto] = useState<string | null>(null);
  const [handPhoto, setHandPhoto] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Images are stored in sessionStorage on the setup page
    const fullBody = sessionStorage.getItem("fullBodyPhotoDataUri");
    const hand = sessionStorage.getItem("handPhotoDataUri");
    setFullBodyPhoto(fullBody);
    setHandPhoto(hand);

    // Clean up session storage after retrieving the data
    if (fullBody) sessionStorage.removeItem("fullBodyPhotoDataUri");
    if (hand) sessionStorage.removeItem("handPhotoDataUri");
  }, []);
  
  const handleGenerate = async () => {
    if (!occasion) return;
    if (!fullBodyPhoto || !handPhoto) {
      toast({
        variant: "destructive",
        title: "Missing Photos",
        description: "Please go back to the setup page and upload your photos.",
      });
      return;
    }

    setIsGenerating(true);
    setOutput(null);

    const result = await handleVirtualStyling({
        fullBodyPhotoDataUri: fullBodyPhoto,
        handPhotoDataUri: handPhoto,
        occasion: occasion,
    });

    setIsGenerating(false);

    if (result.success && result.data) {
        setOutput(result.data);
    } else {
        toast({
            variant: "destructive",
            title: "Styling Failed",
            description: result.error || "Could not generate style. Please try again.",
        });
    }
  };
  
  const handleTryAnother = () => {
    setOutput(null);
    setOccasion("");
  }

  if (output) {
    return <StyledOutput occasion={occasion} onTryAnother={handleTryAnother} result={output} />;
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
