import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { NextRequest } from 'next/server';

// Paths that don't require authentication
const publicPaths = [
  '/',
  '/login',
  '/register',
  '/api/auth',
  '/elections',
];

// Paths that require admin role
const adminPaths = [
  '/admin',
  '/api/admin',
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Check if the path is public
  const isPublicPath = publicPaths.some(path => 
    pathname === path || pathname.startsWith(`${path}/`)
  );
  
  // Check if the path is admin-only
  const isAdminPath = adminPaths.some(path => 
    pathname === path || pathname.startsWith(`${path}/`)
  );
  
  // Skip token check for public paths and static assets
  if (
    isPublicPath || 
    pathname.startsWith('/_next') || 
    pathname.includes('/api/auth') ||
    pathname.match(/\.(ico|png|jpg|jpeg|svg|css|js)$/)
  ) {
    return NextResponse.next();
  }
  
  try {
    // Get the token and verify it
    const token = await getToken({ 
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });
    
    // Check if user is authenticated
    if (!token) {
      // Redirect to login or return 401 for API routes
      if (pathname.includes('/api/')) {
        return new NextResponse(
          JSON.stringify({ error: 'Authentication required' }),
          { status: 401, headers: { 'content-type': 'application/json' }}
        );
      }
      return NextResponse.redirect(new URL('/login', request.url));
    }
    
    // Check if user has admin role for admin paths
    if (isAdminPath && token.role !== 'ADMIN') {
      // Return 403 for API routes or redirect for pages
      if (pathname.includes('/api/')) {
        return new NextResponse(
          JSON.stringify({ error: 'Admin access required' }),
          { status: 403, headers: { 'content-type': 'application/json' }}
        );
      }
      return NextResponse.redirect(new URL('/', request.url));
    }
    
    // Token validation successful, proceed
    return NextResponse.next();
  } catch (error) {
    console.error('Error in middleware:', error);
    
    // Handle JWT validation errors
    if (pathname.includes('/api/')) {
      return new NextResponse(
        JSON.stringify({ error: 'Invalid authentication token' }),
        { status: 401, headers: { 'content-type': 'application/json' }}
      );
    }
    
    // For non-API routes, redirect to login
    return NextResponse.redirect(new URL('/login', request.url));
  }
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}; 