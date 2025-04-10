'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { Button, ButtonProps } from '@/components/ui/button';
import { signOut } from 'next-auth/react';

interface LogoutButtonProps extends ButtonProps {
  redirectUrl?: string;
  showIcon?: boolean;
}

export default function LogoutButton({
  children = 'Déconnexion',
  redirectUrl = '/',
  showIcon = true,
  className = '',
  variant = 'destructive',
  size = 'default',
  ...props
}: LogoutButtonProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoading(true);
      
      // Utilise directement la fonction signOut de NextAuth avec redirection
      await signOut({ 
        callbackUrl: redirectUrl,
        redirect: true
      });
      
    } catch (error) {
      console.error('Logout error:', error);
      // En cas d'erreur, on essaie de rediriger manuellement
      router.push(redirectUrl);
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      className={`${className}`}
      onClick={handleLogout}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <span className="h-4 w-4 animate-spin rounded-full border-b-2 border-white"></span>
          Déconnexion...
        </span>
      ) : (
        <span className="flex items-center gap-2">
          {showIcon && <LogOut className="h-4 w-4" />}
          {children}
        </span>
      )}
    </Button>
  );
} 