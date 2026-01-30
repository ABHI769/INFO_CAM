import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, CameraOff, Scan, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCamera } from '@/hooks/useCamera';
import { useFaceApi } from '@/hooks/useFaceApi';
import { FaceOverlay } from './FaceOverlay';
import { Person, DetectedFace } from '@/types/person';

interface CameraFeedProps {
  persons: Person[];
  isScanning: boolean;
  onToggleScan: () => void;
}

export function CameraFeed({ persons, isScanning, onToggleScan }: CameraFeedProps) {
  const { videoRef, isStreaming, error: cameraError, startCamera, stopCamera } = useCamera();
  const { isLoaded, isLoading, error: modelError, detectFaces } = useFaceApi();
  const [detectedFaces, setDetectedFaces] = useState<DetectedFace[]>([]);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>();

  // Update container size
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setContainerSize({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Detection loop
  const runDetection = useCallback(async () => {
    if (!videoRef.current || !isLoaded || !isScanning || !isStreaming) return;

    const faces = await detectFaces(videoRef.current, persons);
    setDetectedFaces(faces);

    animationRef.current = requestAnimationFrame(() => {
      setTimeout(runDetection, 200); // Run detection every 200ms
    });
  }, [detectFaces, isLoaded, isScanning, isStreaming, persons, videoRef]);

  useEffect(() => {
    if (isScanning && isStreaming && isLoaded) {
      runDetection();
    } else {
      setDetectedFaces([]);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isScanning, isStreaming, isLoaded, runDetection]);

  const error = cameraError || modelError;

  return (
    <div className="glass-panel p-1 glow-border">
      <div 
        ref={containerRef}
        className="relative aspect-video bg-background/50 rounded-lg overflow-hidden"
      >
        {/* Video element */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
          onLoadedMetadata={() => {
            if (containerRef.current) {
              setContainerSize({
                width: containerRef.current.offsetWidth,
                height: containerRef.current.offsetHeight,
              });
            }
          }}
        />

        {/* Overlay when not streaming */}
        <AnimatePresence>
          {!isStreaming && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-background/80"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                  <p className="text-muted-foreground">Loading face detection models...</p>
                </>
              ) : error ? (
                <>
                  <AlertCircle className="w-12 h-12 text-destructive mb-4" />
                  <p className="text-destructive text-center px-4">{error}</p>
                </>
              ) : (
                <>
                  <CameraOff className="w-12 h-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-4">Camera is off</p>
                  <Button onClick={startCamera} disabled={!isLoaded}>
                    <Camera className="w-4 h-4 mr-2" />
                    Start Camera
                  </Button>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Face overlays */}
        {isStreaming && videoRef.current && (
          <FaceOverlay
            faces={detectedFaces}
            videoWidth={videoRef.current.videoWidth || 1280}
            videoHeight={videoRef.current.videoHeight || 720}
            containerWidth={containerSize.width}
            containerHeight={containerSize.height}
          />
        )}

        {/* Scanning indicator */}
        {isScanning && isStreaming && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute top-4 left-4 flex items-center gap-2 glass-panel px-3 py-2"
          >
            <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
            <span className="data-text text-sm">SCANNING</span>
          </motion.div>
        )}

        {/* Stats overlay */}
        {isStreaming && (
          <div className="absolute bottom-4 left-4 glass-panel px-3 py-2">
            <div className="data-text text-xs space-y-1">
              <p className="text-muted-foreground">
                FACES DETECTED: <span className="text-primary">{detectedFaces.length}</span>
              </p>
              <p className="text-muted-foreground">
                DATABASE: <span className="text-primary">{persons.length}</span> PERSONS
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between p-4">
        <div className="flex gap-2">
          {isStreaming ? (
            <Button variant="outline" onClick={stopCamera}>
              <CameraOff className="w-4 h-4 mr-2" />
              Stop Camera
            </Button>
          ) : (
            <Button onClick={startCamera} disabled={!isLoaded || isLoading}>
              <Camera className="w-4 h-4 mr-2" />
              Start Camera
            </Button>
          )}
        </div>

        <Button
          onClick={onToggleScan}
          disabled={!isStreaming}
          variant={isScanning ? "destructive" : "default"}
        >
          <Scan className="w-4 h-4 mr-2" />
          {isScanning ? 'Stop Scanning' : 'Start Scanning'}
        </Button>
      </div>
    </div>
  );
}
