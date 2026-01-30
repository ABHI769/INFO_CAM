import { motion } from 'framer-motion';
import { DetectedFace } from '@/types/person';

interface FaceOverlayProps {
  faces: DetectedFace[];
  videoWidth: number;
  videoHeight: number;
  containerWidth: number;
  containerHeight: number;
}

export function FaceOverlay({ faces, videoWidth, videoHeight, containerWidth, containerHeight }: FaceOverlayProps) {
  const scaleX = containerWidth / videoWidth;
  const scaleY = containerHeight / videoHeight;

  return (
    <div className="absolute inset-0 pointer-events-none">
      {faces.map((face) => {
        const scaledBox = {
          x: face.box.x * scaleX,
          y: face.box.y * scaleY,
          width: face.box.width * scaleX,
          height: face.box.height * scaleY,
        };

        return (
          <motion.div
            key={face.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute"
            style={{
              left: scaledBox.x,
              top: scaledBox.y,
              width: scaledBox.width,
              height: scaledBox.height,
            }}
          >
            {/* Face box with corners */}
            <div className="face-box w-full h-full">
              {/* Scanning animation */}
              <div className="absolute inset-0 overflow-hidden rounded-sm">
                <div className="scan-line h-1 w-full" />
              </div>
            </div>

            {/* Info card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="absolute left-0 top-full mt-2 glass-panel p-3 min-w-[200px] z-10"
            >
              {face.isRecognized && face.person ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                    <span className="text-success text-xs font-medium uppercase tracking-wider">
                      Identified
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-foreground font-semibold">{face.person.name}</p>
                    <div className="data-text text-muted-foreground space-y-0.5">
                      <p>AGE: {face.person.age}</p>
                      <p>HEIGHT: {face.person.height}</p>
                      {face.person.info && (
                        <p className="text-xs opacity-75 mt-1">{face.person.info}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-1 border-t border-border/50">
                    <span className="text-xs text-muted-foreground">Confidence:</span>
                    <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-primary rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${face.confidence}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                    <span className="data-text text-primary text-glow">{face.confidence}%</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-warning animate-pulse" />
                    <span className="text-warning text-xs font-medium uppercase tracking-wider">
                      Unknown
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm">
                    Face detected but not in database
                  </p>
                </div>
              )}
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
}
