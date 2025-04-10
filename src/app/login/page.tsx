import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import AuthForm from '@/components/auth/AuthForm';

export default async function LoginPage() {
  const session = await getServerSession(authOptions);
  
  // If user is already logged in, redirect to home page
  if (session) {
    redirect('/');
  }

  // If user is not logged in, redirect to home page where login form is available
  redirect('/');
} 