"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { User, Hand } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useToast } from "@/hooks/use-toast";

export function SetupForm() {
  const [fullBodyFile, setFullBodyFile] = useState<File | null>(null);
  const [handFile, setHandFile] = useState<File | null>(null);
  const [fullBodyPreview, setFullBodyPreview] = useState<string | null>(null);
  const [handPreview, setHandPreview] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    fileSetter: (file: File | null) => void,
    previewSetter: (url: string | null) => void
  ) => {
    const file = e.target.files?.[0];
    if (file) {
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

  const handleContinue = async () => {
    if (!fullBodyFile || !handFile) {
      toast({
        variant: "destructive",
        title: "Incomplete Uploads",
        description: "Please upload both a full body and a hand photo.",
      });
      return;
    }

    try {
      const fullBodyDataUri = await fileToDataUri(fullBodyFile);
      const handDataUri = await fileToDataUri(handFile);
      
      // Store in sessionStorage to be accessed on the home page
      sessionStorage.setItem("fullBodyPhotoDataUri", fullBodyDataUri);
      sessionStorage.setItem("handPhotoDataUri", handDataUri);
      
      router.push("/home");

    } catch (error) {
      console.error("Error processing images for storage:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not process images. Please try again.",
      });
    }
  };

  const fullBodyPlaceholder = PlaceHolderImages.find(p => p.id === 'full-body-placeholder');
  const handPlaceholder = PlaceHolderImages.find(p => p.id === 'hand-placeholder');

  return (
    <div className="space-y-6">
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
      <Button size="lg" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-lg" onClick={handleContinue}>
        Continue
      </Button>
    </div>
  );
}
