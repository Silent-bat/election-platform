'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

export default function ClearAllSessionsPage() {
  const router = useRouter();
  const [status, setStatus] = useState<'clearing' | 'success' | 'error'>('clearing');
  const [message, setMessage] = useState('Effacement de toutes les sessions en cours...');

  useEffect(() => {
    const clearSessions = async () => {
      try {
        // Appeler notre API pour effacer tous les cookies
        const response = await fetch('/api/auth/clear-session');
        
        if (!response.ok) {
          throw new Error('Échec de suppression des cookies');
        }
        
        // Effacer aussi le localStorage
        localStorage.clear();
        sessionStorage.clear();
        
        setStatus('success');
        setMessage('Toutes les sessions ont été effacées avec succès.');
        
        // Rediriger vers la page d'accueil après 3 secondes
        setTimeout(() => {
          router.push('/');
        }, 3000);
        
      } catch (error) {
        console.error('Erreur lors de l\'effacement des sessions:', error);
        setStatus('error');
        setMessage('Une erreur est survenue lors de l\'effacement des sessions.');
      }
    };
    
    clearSessions();
  }, [router]);
  
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
        <h1 className="text-2xl font-bold mb-4">Nettoyage des sessions</h1>
        
        {status === 'clearing' && (
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 border-t-4 border-blue-500 border-solid rounded-full animate-spin mb-4"></div>
            <p className="text-gray-600">{message}</p>
          </div>
        )}
        
        {status === 'success' && (
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-gray-600 mb-4">{message}</p>
            <p className="text-gray-500 text-sm">Redirection vers la page d'accueil...</p>
          </div>
        )}
        
        {status === 'error' && (
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <p className="text-red-600 mb-4">{message}</p>
            <Button onClick={() => router.push('/')}>
              Retour à l'accueil
            </Button>
          </div>
        )}
      </div>
    </div>
  );
} 