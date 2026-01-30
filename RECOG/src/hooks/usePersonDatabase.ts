import { useState, useCallback, useEffect } from 'react';
import { Person } from '@/types/person';

const STORAGE_KEY = 'face-recognition-persons';

export function usePersonDatabase() {
  const [persons, setPersons] = useState<Person[]>([]);

  // Load persons from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Restore Float32Array from regular arrays
        const restored = parsed.map((p: any) => ({
          ...p,
          faceDescriptor: p.faceDescriptor ? new Float32Array(p.faceDescriptor) : undefined,
          createdAt: new Date(p.createdAt),
        }));
        setPersons(restored);
      } catch (err) {
        console.error('Error loading persons:', err);
      }
    }
  }, []);

  // Save to localStorage whenever persons change
  useEffect(() => {
    if (persons.length > 0) {
      const toStore = persons.map(p => ({
        ...p,
        faceDescriptor: p.faceDescriptor ? Array.from(p.faceDescriptor) : undefined,
      }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
    }
  }, [persons]);

  const addPerson = useCallback((person: Omit<Person, 'id' | 'createdAt'>) => {
    const newPerson: Person = {
      ...person,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
    setPersons(prev => [...prev, newPerson]);
    return newPerson;
  }, []);

  const updatePerson = useCallback((id: string, updates: Partial<Person>) => {
    setPersons(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);

  const deletePerson = useCallback((id: string) => {
    setPersons(prev => {
      const filtered = prev.filter(p => p.id !== id);
      if (filtered.length === 0) {
        localStorage.removeItem(STORAGE_KEY);
      }
      return filtered;
    });
  }, []);

  const getPerson = useCallback((id: string) => {
    return persons.find(p => p.id === id);
  }, [persons]);

  return {
    persons,
    addPerson,
    updatePerson,
    deletePerson,
    getPerson,
  };
}
