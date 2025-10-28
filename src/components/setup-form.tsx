"use client";

import { useState } from "react";
import Image from "next/image";
import { User, Hand, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { handleVirtualStyling } from "@/app/actions";
import { StyledOutput } from "./styled-output";
import type { ApplyVirtualStylingOutput } from "@/ai/ai-virtual-styling";

export function SetupForm() {
  const [fullBodyFile, setFullBodyFile] = useState<File | null>(null);
  const [handFile, setHandFile] = useState<File | null>(null);
  const [fullBodyPreview, setFullBodyPreview] = useState<string | null>(null);
  const [handPreview, setHandPreview] = useState<string | null>(null);
  const [occasion, setOccasion] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [output, setOutput] = useState<ApplyVirtualStylingOutput | null>(null);

  const { toast } = useToast();

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    fileSetter: (file: File | null) => void,
    previewSetter: (url: string | null) => void
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1 * 1024 * 1024 * 1024) { // 1GB limit
        toast({
          variant: "destructive",
          title: "Image too large",
          description: "Please upload an image smaller than 1GB.",
        });
        e.target.value = ''; // Clear the input
        return;
      }
      fileSetter(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        previewSetter(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      fileSetter(null);
      previewSetter(null);
    }
  };

  const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleGenerateStyle = async () => {
    if (!fullBodyFile || !handFile || !occasion) {
      toast({
        variant: "destructive",
        title: "Incomplete Information",
        description: "Please upload both photos and provide an occasion.",
      });
      return;
    }

    setIsGenerating(true);
    setOutput(null);

    try {
      const fullBodyDataUri = await fileToDataUri(fullBodyFile);
      const handDataUri = await fileToDataUri(handFile);
      
      const result = await handleVirtualStyling({
        fullBodyPhotoDataUri: fullBodyDataUri,
        handPhotoDataUri: handDataUri,
        occasion: occasion,
      });

      if (result.success && result.data) {
        setOutput(result.data);
      } else {
        throw new Error(result.error || "AI styling failed.");
      }

    } catch (error) {
      console.error("Error generating style:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Could not generate style. Please try again.",
      });
    } finally {
      setIsGenerating(false);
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
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="shadow-lg">
          <CardContent className="p-4">
            <Label htmlFor="full-body-photo" className="cursor-pointer">
              <div className="aspect-[3/4] border-2 border-dashed rounded-lg flex flex-col items-center justify-center text-muted-foreground hover:bg-accent/50 transition-colors relative overflow-hidden">
                {fullBodyPreview ? (
                  <Image src={fullBodyPreview} alt="Full body preview" fill className="object-cover" />
                ) : (
                  <>
                    <User className="w-10 h-10 mb-2" />
                    <span className="text-sm font-medium">Upload Full Body Photo</span>
                  </>
                )}
              </div>
            </Label>
            <Input id="full-body-photo" type="file" accept="image/*" className="sr-only" onChange={(e) => handleFileChange(e, setFullBodyFile, setFullBodyPreview)} />
          </CardContent>
        </Card>
        <Card className="shadow-lg">
          <CardContent className="p-4">
            <Label htmlFor="hand-photo" className="cursor-pointer">
              <div className="aspect-square border-2 border-dashed rounded-lg flex flex-col items-center justify-center text-muted-foreground hover:bg-accent/50 transition-colors relative overflow-hidden">
                {handPreview ? (
                  <Image src={handPreview} alt="Hand preview" fill className="object-cover" />
                ) : (
                  <>
                    <Hand className="w-10 h-10 mb-2" />
                    <span className="text-sm font-medium">Upload Hands Photo</span>
                  </>
                )}
              </div>
            </Label>
            <Input id="hand-photo" type="file" accept="image/*" className="sr-only" onChange={(e) => handleFileChange(e, setHandFile, setHandPreview)} />
          </CardContent>
        </Card>
      </div>
      <div className="flex flex-col sm:flex-row gap-2">
          <Input
            type="text"
            placeholder="e.g., Wedding, Interview, Date Night..."
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            className="text-center sm:text-left text-lg h-12"
            disabled={isGenerating}
          />
          <Button size="lg" onClick={handleGenerateStyle} disabled={isGenerating || !occasion || !fullBodyFile || !handFile} className="h-12 text-lg">
            <Wand2 className="mr-2 h-5 w-5" />
            {isGenerating ? "Styling you..." : "Get Ready with AI"}
          </Button>
        </div>
    </div>
  );
}
