'use client';

import { useState, useRef, ChangeEvent } from 'react';
import { Upload, Camera, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BedCard } from './BedCard';
import { api } from '@/lib/api';
import { type BedData } from '@/types/healthcare';

export function RealTimeBedDetector() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [detectionResults, setDetectionResults] = useState<BedData[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (JPEG, PNG, etc.)');
      return;
    }

    // Preview the image
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Perform detection
    performDetection(file);
  };

  const performDetection = async (imageFile: File) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await api.detectBedsFromImage(imageFile);
      setDetectionResults(result.beds);
    } catch (err) {
      console.error('Detection failed:', err);
      setError('Failed to detect beds in the image. Please try another image.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleImageUpload(event);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      // Create a fake event to process the dropped file
      const fakeEvent = {
        target: {
          files: [file]
        }
      } as unknown as ChangeEvent<HTMLInputElement>;
      handleImageUpload(fakeEvent);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Real-time Bed Detection
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div 
            className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={triggerFileInput}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileInputChange}
              accept="image/*"
              className="hidden"
            />
            <div className="flex flex-col items-center justify-center gap-4">
              <div className="p-3 bg-muted rounded-full">
                <Upload className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium">Click to upload or drag and drop</p>
                <p className="text-sm text-muted-foreground">Supports JPG, PNG, WEBP (Max 10MB)</p>
              </div>
              <Button variant="outline" onClick={(e) => {
                e.stopPropagation();
                triggerFileInput();
              }}>
                <ImageIcon className="h-4 w-4 mr-2" />
                Select Image
              </Button>
            </div>
          </div>
          
          {loading && (
            <div className="mt-6 flex flex-col items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
              <p>Analyzing image for bed occupancy...</p>
              <p className="text-sm text-muted-foreground mt-2">This may take a few moments</p>
            </div>
          )}
          
          {error && (
            <div className="mt-4 p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
              <p className="text-destructive font-medium">{error}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {imagePreview && !loading && (
        <Card>
          <CardHeader>
            <CardTitle>Uploaded Image</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-center">
              <img 
                src={imagePreview} 
                alt="Uploaded for bed detection" 
                className="max-h-96 rounded-lg object-contain border"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {detectionResults && detectionResults.length > 0 && !loading && (
        <Card>
          <CardHeader>
            <CardTitle>Detection Results</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {detectionResults.map((bed, index) => (
                  <BedCard key={bed.bed_id} bed={bed} delay={0.05 * index} />
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-blue-800">Total Beds</h3>
                <p className="text-2xl font-bold text-blue-900">{detectionResults.length}</p>
              </div>
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                <h3 className="font-semibold text-red-800">Occupied</h3>
                <p className="text-2xl font-bold text-red-900">
                  {detectionResults.filter(b => b.status === 'OCCUPIED').length}
                </p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <h3 className="font-semibold text-green-800">Available</h3>
                <p className="text-2xl font-bold text-green-900">
                  {detectionResults.filter(b => b.status === 'FREE').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}