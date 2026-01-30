import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Camera, Upload, X, Check, User, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Person } from '@/types/person';
import { useFaceApi } from '@/hooks/useFaceApi';

interface PersonDatabaseProps {
  persons: Person[];
  onAddPerson: (person: Omit<Person, 'id' | 'createdAt'>) => Person;
  onDeletePerson: (id: string) => void;
}

export function PersonDatabase({ persons, onAddPerson, onDeletePerson }: PersonDatabaseProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [info, setInfo] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [captureError, setCaptureError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { getFaceDescriptor, isLoaded } = useFaceApi();

  const resetForm = () => {
    setPhoto(null);
    setName('');
    setAge('');
    setHeight('');
    setInfo('');
    setCaptureError(null);
  };

  const stopCaptureCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCapturing(false);
  };

  const startCaptureCamera = async () => {
    try {
      setCaptureError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsCapturing(true);
      }
    } catch (err) {
      setCaptureError('Unable to access camera');
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(videoRef.current, 0, 0);
    setPhoto(canvas.toDataURL('image/jpeg', 0.9));
    stopCaptureCamera();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setPhoto(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!photo || !name || !age || !height) return;

    setIsProcessing(true);
    setCaptureError(null);

    try {
      // Create an image element to get face descriptor
      const img = new Image();
      img.src = photo;
      await new Promise((resolve) => { img.onload = resolve; });

      const descriptor = await getFaceDescriptor(img);
      
      if (!descriptor) {
        setCaptureError('No face detected in photo. Please try again with a clear face photo.');
        setIsProcessing(false);
        return;
      }

      onAddPerson({
        name,
        age: parseInt(age),
        height,
        info,
        photo,
        faceDescriptor: descriptor,
      });

      resetForm();
      setIsOpen(false);
    } catch (err) {
      setCaptureError('Error processing face. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    return () => stopCaptureCamera();
  }, []);

  return (
    <div className="glass-panel p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <User className="w-5 h-5 text-primary" />
          Person Database
        </h2>
        <Dialog open={isOpen} onOpenChange={(open) => {
          setIsOpen(open);
          if (!open) {
            stopCaptureCamera();
            resetForm();
          }
        }}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-1" />
              Add Person
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-panel border-border max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Person</DialogTitle>
            </DialogHeader>

            <div className="space-y-4 pt-4">
              {/* Photo capture */}
              <div className="space-y-2">
                <Label>Photo</Label>
                <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
                  {isCapturing ? (
                    <>
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-2">
                        <Button size="sm" onClick={capturePhoto}>
                          <Check className="w-4 h-4 mr-1" />
                          Capture
                        </Button>
                        <Button size="sm" variant="outline" onClick={stopCaptureCamera}>
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </>
                  ) : photo ? (
                    <>
                      <img src={photo} alt="Captured" className="w-full h-full object-cover" />
                      <Button
                        size="sm"
                        variant="outline"
                        className="absolute top-2 right-2"
                        onClick={() => setPhoto(null)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full gap-2">
                      <div className="flex gap-2">
                        <Button size="sm" onClick={startCaptureCamera} disabled={!isLoaded}>
                          <Camera className="w-4 h-4 mr-1" />
                          Camera
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()}>
                          <Upload className="w-4 h-4 mr-1" />
                          Upload
                        </Button>
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileUpload}
                      />
                    </div>
                  )}
                </div>
                {captureError && (
                  <p className="text-destructive text-sm">{captureError}</p>
                )}
              </div>

              {/* Form fields */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="25"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="height">Height</Label>
                <Input
                  id="height"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  placeholder="5'10&quot;"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="info">Additional Info</Label>
                <Textarea
                  id="info"
                  value={info}
                  onChange={(e) => setInfo(e.target.value)}
                  placeholder="Any additional information..."
                  rows={3}
                />
              </div>

              <Button
                onClick={handleSubmit}
                disabled={!photo || !name || !age || !height || isProcessing}
                className="w-full"
              >
                {isProcessing ? 'Processing...' : 'Add Person'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Person list */}
      <div className="space-y-2 max-h-[400px] overflow-y-auto">
        <AnimatePresence>
          {persons.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">
              No persons in database. Add someone to start recognition.
            </p>
          ) : (
            persons.map((person) => (
              <motion.div
                key={person.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg group"
              >
                <img
                  src={person.photo}
                  alt={person.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-primary/30"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{person.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Age: {person.age} | {person.height}
                  </p>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
                  onClick={() => onDeletePerson(person.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
