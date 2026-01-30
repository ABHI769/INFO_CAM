import { useCallback, useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';
import { Person, DetectedFace } from '@/types/person';

const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';

export function useFaceApi() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const labeledDescriptorsRef = useRef<faceapi.LabeledFaceDescriptors[]>([]);

  const loadModels = useCallback(async () => {
    if (isLoaded || isLoading) return;
    
    setIsLoading(true);
    setError(null);

    try {
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      ]);
      setIsLoaded(true);
    } catch (err) {
      setError('Failed to load face detection models');
      console.error('Face API loading error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [isLoaded, isLoading]);

  const getFaceDescriptor = useCallback(async (imageElement: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement): Promise<Float32Array | null> => {
    if (!isLoaded) return null;

    try {
      const detection = await faceapi
        .detectSingleFace(imageElement, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

      return detection?.descriptor ? new Float32Array(detection.descriptor) : null;
    } catch (err) {
      console.error('Error getting face descriptor:', err);
      return null;
    }
  }, [isLoaded]);

  const updateLabeledDescriptors = useCallback((persons: Person[]) => {
    const validPersons = persons.filter(p => p.faceDescriptor);
    labeledDescriptorsRef.current = validPersons.map(person => 
      new faceapi.LabeledFaceDescriptors(person.id, [person.faceDescriptor!])
    );
  }, []);

  const detectFaces = useCallback(async (
    videoElement: HTMLVideoElement,
    persons: Person[]
  ): Promise<DetectedFace[]> => {
    if (!isLoaded || !videoElement) return [];

    try {
      const detections = await faceapi
        .detectAllFaces(videoElement, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptors();

      if (detections.length === 0) return [];

      const displaySize = { width: videoElement.videoWidth, height: videoElement.videoHeight };
      const resizedDetections = faceapi.resizeResults(detections, displaySize);

      updateLabeledDescriptors(persons);

      return resizedDetections.map((detection, index) => {
        const box = detection.detection.box;
        let matchedPerson: Person | undefined;
        let confidence = 0;
        let isRecognized = false;

        if (labeledDescriptorsRef.current.length > 0) {
          const faceMatcher = new faceapi.FaceMatcher(labeledDescriptorsRef.current, 0.6);
          const match = faceMatcher.findBestMatch(detection.descriptor);
          
          if (match.label !== 'unknown') {
            matchedPerson = persons.find(p => p.id === match.label);
            confidence = Math.round((1 - match.distance) * 100);
            isRecognized = true;
          }
        }

        return {
          id: `face-${index}-${Date.now()}`,
          box: {
            x: box.x,
            y: box.y,
            width: box.width,
            height: box.height,
          },
          person: matchedPerson,
          confidence,
          isRecognized,
        };
      });
    } catch (err) {
      console.error('Face detection error:', err);
      return [];
    }
  }, [isLoaded, updateLabeledDescriptors]);

  useEffect(() => {
    loadModels();
  }, [loadModels]);

  return {
    isLoaded,
    isLoading,
    error,
    detectFaces,
    getFaceDescriptor,
    loadModels,
  };
}
