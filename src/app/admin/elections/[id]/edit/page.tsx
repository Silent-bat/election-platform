'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ElectionForm from '@/components/admin/ElectionForm';

export default function EditElectionPage() {
  const params = useParams();
  const router = useRouter();
  const [election, setElection] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (params.id) {
      fetchElection();
    }
  }, [params.id]);

  const fetchElection = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/admin/elections/${params.id}`);
      setElection(response.data);
    } catch (error) {
      console.error('Error fetching election:', error);
      setError('Failed to load election. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="animate-spin h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading election details...</p>
      </div>
    );
  }

  if (error || !election) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 text-red-600 p-6 rounded-lg text-center">
          <p>{error || 'Election not found'}</p>
          <div className="mt-4 flex justify-center gap-4">
            <Button variant="outline" onClick={() => router.push('/admin/elections')}>
              Back to Elections
            </Button>
            <Button onClick={fetchElection}>
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Button 
          variant="outline" 
          size="sm" 
          className="mb-4"
          onClick={() => router.push('/admin/elections')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Elections
        </Button>
        <h1 className="text-3xl font-bold">Edit Election</h1>
        <p className="text-gray-600">{election.title}</p>
      </div>
      
      <ElectionForm mode="edit" election={election} />
    </div>
  );
} 