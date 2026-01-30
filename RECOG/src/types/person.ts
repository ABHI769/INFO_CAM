export interface Person {
  id: string;
  name: string;
  age: number;
  height: string;
  info: string;
  photo: string;
  faceDescriptor?: Float32Array;
  createdAt: Date;
}

export interface DetectedFace {
  id: string;
  box: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  person?: Person;
  confidence: number;
  isRecognized: boolean;
}
