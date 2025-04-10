import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    // Get the current session
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { success: false, message: "No active session" },
        { status: 400 }
      );
    }
    
    // Return success response with instructions to clear cookies
    return NextResponse.json(
      { success: true, message: "Logged out successfully" },
      { 
        status: 200,
        headers: {
          'Set-Cookie': [
            // Clear the session token cookie
            'next-auth.session-token=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax',
            // Clear the callback URL cookie
            'next-auth.callback-url=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax',
            // Clear the CSRF token cookie
            'next-auth.csrf-token=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax'
          ]
        }
      }
    );
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { success: false, message: "Error during logout" },
      { status: 500 }
    );
  }
} 