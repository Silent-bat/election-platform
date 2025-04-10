import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  // Liste de tous les cookies à supprimer
  const cookiesToClear = [
    // NextAuth cookies
    'next-auth.session-token',
    'next-auth.callback-url',
    'next-auth.csrf-token',
    '__Secure-next-auth.callback-url',
    '__Secure-next-auth.session-token',
    '__Secure-next-auth.csrf-token',
    '__Host-next-auth.csrf-token',
    // Cookies potentiels du navigateur
    'next-auth.session-token',
    '.next-auth.session-token',
    'host.next-auth.session-token',
    // Autres cookies potentiels
    'next-auth.pkce.code_verifier'
  ];

  // Crée un tableau pour toutes les instructions Set-Cookie
  const cookieHeaders = cookiesToClear.map(name => {
    // Pour chaque cookie, ajoute ces domaines
    const domains = ['', 'localhost', '.localhost'];
    
    // Génère les en-têtes Set-Cookie pour chaque domaine
    return domains.map(domain => {
      const domainPart = domain ? `; Domain=${domain}` : '';
      return `${name}=; Max-Age=0; Path=/${domainPart}; HttpOnly; SameSite=Lax`;
    });
  }).flat();

  // Ajoute des headers de cache pour empêcher la mise en cache
  return new NextResponse('All session cookies cleared', {
    status: 200,
    headers: {
      'Set-Cookie': cookieHeaders,
      'Content-Type': 'text/plain',
      'Cache-Control': 'no-store, max-age=0, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    }
  });
} 