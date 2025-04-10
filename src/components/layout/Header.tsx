'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { LogIn, UserPlus } from 'lucide-react';
import LogoutButton from '@/components/ui/LogoutButton';
import AuthDialog from '@/components/auth/AuthDialog';

export default function Header() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const isAdmin = session?.user?.role === 'ADMIN';
  
  // État pour contrôler l'ouverture de la boîte de dialogue
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);
  const [activeAuthTab, setActiveAuthTab] = useState<'login' | 'register'>('login');

  // Fonction pour ouvrir le dialogue de connexion
  const openLoginDialog = () => {
    setActiveAuthTab('login');
    setIsAuthDialogOpen(true);
  };

  // Fonction pour ouvrir le dialogue d'inscription
  const openRegisterDialog = () => {
    setActiveAuthTab('register');
    setIsAuthDialogOpen(true);
  };

  const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const isActive = (path: string) => {
    return pathname === path;
  };

  return (
    <>
      <header className="bg-white backdrop-blur-md bg-opacity-80 border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/" className="text-xl font-bold text-blue-600 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-6 h-6 mr-2">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
              </svg>
              Election
            </Link>
            
            <nav className="hidden md:flex items-center space-x-6">
              <Link
                href="/"
                className={`text-sm font-medium transition-colors ${
                  isActive('/') ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'
                }`}
              >
                Accueil
              </Link>
              <Link
                href="/elections"
                className={`text-sm font-medium transition-colors ${
                  isActive('/elections') ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'
                }`}
              >
                Elections
              </Link>
              <Link
                href="/faq"
                className={`text-sm font-medium transition-colors ${
                  isActive('/faq') ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'
                }`}
              >
                FAQ
              </Link>
              {status === 'authenticated' && (
                <>
                  <Link
                    href="/dashboard"
                    className={`text-sm font-medium transition-colors ${
                      isActive('/dashboard') ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'
                    }`}
                  >
                    Tableau de bord
                  </Link>
                  <Link
                    href="/my-votes"
                    className={`text-sm font-medium transition-colors ${
                      isActive('/my-votes') ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'
                    }`}
                  >
                    Mes Votes
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      className={`text-sm font-medium transition-colors ${
                        pathname.startsWith('/admin') ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'
                      }`}
                    >
                      Administration
                    </Link>
                  )}
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center space-x-3">
            {status === 'authenticated' ? (
              <>
                <LogoutButton 
                  variant="ghost" 
                  size="sm" 
                  className="text-gray-600 hover:text-red-600 hover:bg-red-50"
                >
                  <span className="hidden sm:inline">Déconnexion</span>
                </LogoutButton>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                      <Avatar className="h-8 w-8 ring-2 ring-blue-500 ring-offset-2">
                        <AvatarImage src={session.user.image ?? undefined} alt={session.user.name ?? "User"} />
                        <AvatarFallback className="bg-blue-600 text-white">{getInitials(session.user.name)}</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{session.user.name}</p>
                        <p className="text-xs leading-none text-gray-500">{session.user.email}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/profile">Mon Profil</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard">Tableau de bord</Link>
                    </DropdownMenuItem>
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link href="/admin">Tableau de bord Admin</Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild className="text-red-600">
                      <LogoutButton variant="ghost" className="w-full justify-start px-2 text-red-600">
                        Déconnexion
                      </LogoutButton>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="flex items-center gap-1 font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                  onClick={openLoginDialog}
                >
                  <LogIn className="h-4 w-4" />
                  <span>Connexion</span>
                </Button>
                <Button 
                  size="sm" 
                  className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 rounded-full px-4 shadow-sm"
                  onClick={openRegisterDialog}
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Inscription</span>
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Dialogue d'authentification */}
      <AuthDialog 
        isOpen={isAuthDialogOpen} 
        onClose={() => setIsAuthDialogOpen(false)} 
        defaultTab={activeAuthTab} 
      />
    </>
  );
} 