import { motion } from 'framer-motion';
import { Scan, Database, Shield, Zap } from 'lucide-react';

export function Header() {
  return (
    <header className="glass-panel px-6 py-4 mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="relative"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Scan className="w-6 h-6 text-primary-foreground" />
            </div>
            <motion.div
              className="absolute inset-0 rounded-xl bg-primary/30 blur-lg -z-10"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </motion.div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              Face Recognition System
            </h1>
            <p className="text-sm text-muted-foreground">
              Real-time detection & identification
            </p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <StatusItem icon={Database} label="Database" status="Ready" />
          <StatusItem icon={Shield} label="Security" status="Active" />
          <StatusItem icon={Zap} label="Processing" status="Online" />
        </div>
      </div>
    </header>
  );
}

interface StatusItemProps {
  icon: React.ElementType;
  label: string;
  status: string;
}

function StatusItem({ icon: Icon, label, status }: StatusItemProps) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="w-4 h-4 text-muted-foreground" />
      <div className="text-xs">
        <p className="text-muted-foreground">{label}</p>
        <p className="font-medium text-success">{status}</p>
      </div>
    </div>
  );
}
