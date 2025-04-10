'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import { format } from 'date-fns';
import { ArrowLeft, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import CandidateCard from '@/components/elections/CandidateCard';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#FF5733', '#6B8E23', '#4B0082'];

export default function ElectionPage() {
  const params = useParams();
  const router = useRouter();
  const [election, setElection] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [votingError, setVotingError] = useState('');
  const [votingSuccess, setVotingSuccess] = useState(false);
  const [candidateVotes, setCandidateVotes] = useState<Record<string, number>>({});

  useEffect(() => {
    if (params.id) {
      fetchElection();
    }
  }, [params.id]);

  const fetchElection = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`/api/elections/${params.id}`);
      setElection(response.data);
      
      // Calculate votes per candidate
      const votesMap: Record<string, number> = {};
      response.data.candidates.forEach((candidate: any) => {
        votesMap[candidate.id] = 0;
      });
      
      if (response.data.votes) {
        response.data.votes.forEach((vote: any) => {
          if (votesMap[vote.candidateId] !== undefined) {
            votesMap[vote.candidateId]++;
          }
        });
      }
      
      setCandidateVotes(votesMap);
    } catch (error) {
      console.error('Error fetching election:', error);
      setError('Failed to load election details. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (candidateId: string) => {
    setVotingError('');
    setVotingSuccess(false);
    
    try {
      await axios.post('/api/vote', {
        electionId: params.id,
        candidateId
      });
      
      setVotingSuccess(true);
      await fetchElection(); // Refresh data to update UI
    } catch (error: any) {
      console.error('Error voting:', error);
      setVotingError(error.response?.data?.error || 'Failed to submit your vote. Please try again.');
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
          <div className="mt-4 flex justify-center">
            <Button variant="outline" onClick={() => router.push('/elections')}>
              Back to Elections
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const isActive = new Date(election.endDate) > new Date();
  const hasStarted = new Date(election.startDate) <= new Date();
  const hasVoted = election.hasVoted;
  const totalVotes = election.votes?.length || 0;
  const showResults = !isActive || hasVoted; // Show results if election ended or user has voted

  // Prepare chart data
  const chartData = election.candidates.map((candidate: any) => ({
    name: candidate.name,
    value: candidateVotes[candidate.id] || 0,
    party: candidate.party
  }));

  const getStatusBadge = () => {
    if (!hasStarted) {
      return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">Upcoming</Badge>;
    }
    if (isActive) {
      return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">Active</Badge>;
    }
    return <Badge variant="outline" className="bg-gray-100 text-gray-800 border-gray-300">Ended</Badge>;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Button 
          variant="outline" 
          size="sm" 
          className="mb-4"
          onClick={() => router.push('/elections')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Elections
        </Button>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold">{election.title}</h1>
              {getStatusBadge()}
            </div>
            <p className="text-gray-600 mt-2">{election.description}</p>
          </div>
          
          <div className="text-sm text-gray-600 flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {isActive ? (
              <span>Ends: {format(new Date(election.endDate), 'MMM d, yyyy, HH:mm')}</span>
            ) : (
              <span>Ended: {format(new Date(election.endDate), 'MMM d, yyyy, HH:mm')}</span>
            )}
          </div>
        </div>
      </div>

      {votingError && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-md mb-6">
          {votingError}
        </div>
      )}

      {votingSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-600 p-4 rounded-md mb-6">
          Your vote has been successfully recorded. Thank you for participating!
        </div>
      )}

      {hasVoted && (
        <div className="bg-blue-50 border border-blue-200 text-blue-600 p-4 rounded-md mb-6">
          You have already voted in this election.
        </div>
      )}

      {showResults && totalVotes > 0 && (
        <Card className="mb-8 p-4">
          <h2 className="text-xl font-bold mb-4">Election Results</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  nameKey="name"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {chartData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any, name: any, props: any) => [
                    `${value} votes (${((value / totalVotes) * 100).toFixed(1)}%)`, 
                    props.payload.party || name
                  ]}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="text-sm text-gray-600 text-center mt-2">
            Total votes: {totalVotes}
          </div>
        </Card>
      )}

      <h2 className="text-xl font-bold mb-4">Candidates</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {election.candidates.map((candidate: any) => (
          <CandidateCard
            key={candidate.id}
            candidate={candidate}
            onVote={handleVote}
            isVoted={hasVoted}
            userVotedForThisCandidate={election.userVote === candidate.id}
            totalVotes={totalVotes}
            candidateVotes={candidateVotes[candidate.id] || 0}
            isElectionActive={isActive && hasStarted}
            showResults={showResults}
          />
        ))}
      </div>
    </div>
  );
} 