import { useState } from 'react';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { CameraFeed } from '@/components/CameraFeed';
import { PersonDatabase } from '@/components/PersonDatabase';
import { usePersonDatabase } from '@/hooks/usePersonDatabase';

const Index = () => {
  const [isScanning, setIsScanning] = useState(false);
  const { persons, addPerson, deletePerson } = usePersonDatabase();

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <Header />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main camera feed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            <CameraFeed
              persons={persons}
              isScanning={isScanning}
              onToggleScan={() => setIsScanning(!isScanning)}
            />
          </motion.div>

          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <PersonDatabase
              persons={persons}
              onAddPerson={addPerson}
              onDeletePerson={deletePerson}
            />

            {/* Quick stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-panel p-4 mt-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-3">System Info</h3>
              <div className="space-y-3">
                <StatRow label="Detection Model" value="TinyFace" />
                <StatRow label="Recognition" value="128D Vectors" />
                <StatRow label="Threshold" value="0.6" />
                <StatRow label="FPS Target" value="~5" />
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Footer info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-6 text-center text-xs text-muted-foreground"
        >
          <p>Face detection powered by face-api.js | All processing happens locally in your browser</p>
        </motion.div>
      </div>
    </div>
  );
};

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-muted-foreground text-sm">{label}</span>
      <span className="data-text text-primary">{value}</span>
    </div>
  );
}

export default Index;
