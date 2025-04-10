'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';

export default function SignOutPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function performSignout() {
      try {
        // First call our custom API route to clear cookies
        const response = await fetch('/api/auth/signout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.message || 'Something went wrong');
        }

        // Then use NextAuth's signOut for client-side cleanup
        await signOut({ redirect: false });
        
        // Redirect to home page
        router.push('/');
        router.refresh();
      } catch (error) {
        console.error('Signout error:', error);
        setError(error instanceof Error ? error.message : 'Failed to sign out');
      }
    }

    performSignout();
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full">
        <h1 className="text-2xl font-bold mb-4 text-center">Déconnexion</h1>
        
        {error ? (
          <>
            <p className="text-red-600 mb-4 text-center">{error}</p>
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={() => router.push('/')}
            >
              Retour à l'accueil
            </Button>
          </>
        ) : (
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 border-t-4 border-blue-500 border-solid rounded-full animate-spin mb-4"></div>
            <p className="text-gray-600">Déconnexion en cours...</p>
          </div>
        )}
      </div>
    </div>
  );
} 