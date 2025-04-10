import { useSession, signIn, signOut } from 'next-auth/react';
import { Session } from 'next-auth';
import { useEffect } from 'react';

/**
 * Hook to access the user's session with type safety
 * @returns The session object with properly typed user fields
 */
export const useAuthSession = () => {
  const { data: session, status, update } = useSession();
  
  // Auto-refresh the session when it's about to expire
  useEffect(() => {
    if (session) {
      const expiryDate = new Date(session.expires).getTime();
      const now = Date.now();
      const timeUntilExpiry = expiryDate - now;
      
      // If session expires in less than a day, refresh it
      if (timeUntilExpiry < 24 * 60 * 60 * 1000) {
        // Schedule refresh slightly before expiration
        const refreshTimer = setTimeout(() => {
          update();
        }, timeUntilExpiry - 60 * 1000); // 1 minute before expiry
        
        return () => clearTimeout(refreshTimer);
      }
    }
  }, [session, update]);
  
  return { session, status, loading: status === 'loading' };
};

/**
 * Check if the current user has admin permissions
 * @param session The session object
 * @returns boolean indicating if user is an admin
 */
export const isAdmin = (session: Session | null) => {
  return session?.user?.role === 'ADMIN';
};

/**
 * Sign in with credentials
 * @param email User email
 * @param password User password
 * @returns Promise resolving to authentication result
 */
export const loginWithCredentials = async (email: string, password: string) => {
  return signIn('credentials', {
    email,
    password,
    redirect: false,
  });
};

/**
 * Sign out the current user
 * @param callbackUrl URL to redirect to after sign out (optional)
 */
export const logout = (callbackUrl?: string) => {
  return signOut({
    callbackUrl: callbackUrl || '/',
  });
};

/**
 * Get user role from session
 * @param session The session object
 * @returns User role or null if not authenticated
 */
export const getUserRole = (session: Session | null) => {
  return session?.user?.role || null;
};

/**
 * Check if user has required role to access a feature
 * @param session The session object
 * @param requiredRole Role required for access
 * @returns boolean indicating if user has required role
 */
export const hasRequiredRole = (session: Session | null, requiredRole: string) => {
  const userRole = getUserRole(session);
  
  if (!userRole) return false;
  
  // Admin role has access to everything
  if (userRole === 'ADMIN') return true;
  
  // Return true if user has exactly the required role
  return userRole === requiredRole;
}; 