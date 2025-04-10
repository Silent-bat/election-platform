'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { format } from 'date-fns';
import { 
  ArrowUpRight, CheckCircle2, Calendar, Clock, 
  Vote, BarChart, History, AlertCircle 
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface VoteRecord {
  id: string;
  createdAt: string;
  election: {
    id: string;
    title: string;
    description: string;
    endDate: string;
  };
  candidate: {
    id: string;
    name: string;
    party: string | null;
    image: string | null;
  };
}

export default function MyVotesPage() {
  const [votes, setVotes] = useState<VoteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'past'>('all');

  useEffect(() => {
    fetchVotes();
  }, []);

  const fetchVotes = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/my-votes');
      setVotes(response.data);
    } catch (error) {
      console.error('Error fetching votes:', error);
      setError('Failed to load your voting history. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  // Filter votes based on active tab
  const filteredVotes = votes.filter(vote => {
    const electionEndDate = new Date(vote.election.endDate);
    const isActive = electionEndDate > new Date();
    
    if (activeTab === 'all') return true;
    if (activeTab === 'active') return isActive;
    return !isActive; // past elections
  });

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
          <p className="mt-6 text-gray-600">Loading your voting history...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 text-red-600 p-8 rounded-lg text-center max-w-xl mx-auto">
          <h3 className="text-lg font-medium mb-2">Error</h3>
          <p>{error}</p>
          <Button 
            variant="outline" 
            className="mt-6"
            onClick={fetchVotes}
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-10">
        <div className="container mx-auto px-4">
          <div className="flex items-center mb-2">
            <History className="h-5 w-5 mr-2" />
            <h1 className="text-2xl md:text-3xl font-bold">My Voting History</h1>
          </div>
          <p className="text-blue-100 max-w-2xl">
            Track your participation in elections and see your voting record
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Card className="shadow-sm border-0 mb-8">
          <CardHeader>
            <CardTitle className="text-xl">Your Voting Statistics</CardTitle>
            <CardDescription>Summary of your participation in elections</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-blue-50 rounded-lg p-4 flex flex-col items-center justify-center">
                <Vote className="h-8 w-8 text-blue-600 mb-2" />
                <div className="text-2xl font-bold">{votes.length}</div>
                <div className="text-sm text-gray-500">Total Votes Cast</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4 flex flex-col items-center justify-center">
                <BarChart className="h-8 w-8 text-green-600 mb-2" />
                <div className="text-2xl font-bold">
                  {votes.filter(vote => new Date(vote.election.endDate) > new Date()).length}
                </div>
                <div className="text-sm text-gray-500">Active Elections</div>
              </div>
              <div className="bg-indigo-50 rounded-lg p-4 flex flex-col items-center justify-center">
                <Calendar className="h-8 w-8 text-indigo-600 mb-2" />
                <div className="text-2xl font-bold">
                  {new Set(votes.map(vote => vote.election.id)).size}
                </div>
                <div className="text-sm text-gray-500">Elections Participated</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {votes.length === 0 ? (
          <Card className="shadow-sm border-0 text-center py-12">
            <CardContent>
              <div className="mb-6 text-gray-400">
                <AlertCircle className="h-16 w-16 mx-auto" />
              </div>
              <h3 className="text-xl font-medium text-gray-800 mb-2">No votes yet</h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                You haven't participated in any elections yet. Browse available elections to cast your vote.
              </p>
              <Link href="/elections">
                <Button size="lg">
                  Browse Elections
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-sm border-0">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-xl">Your Votes</CardTitle>
                <Link href="/elections">
                  <Button variant="outline" size="sm">
                    Browse Elections
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs 
                defaultValue="all" 
                className="mt-2"
                onValueChange={(value) => setActiveTab(value as 'all' | 'active' | 'past')}
              >
                <TabsList className="mb-6">
                  <TabsTrigger value="all">
                    All Votes
                    <Badge variant="secondary" className="ml-2 text-xs">{votes.length}</Badge>
                  </TabsTrigger>
                  <TabsTrigger value="active">
                    Active Elections
                    <Badge variant="secondary" className="ml-2 text-xs">
                      {votes.filter(vote => new Date(vote.election.endDate) > new Date()).length}
                    </Badge>
                  </TabsTrigger>
                  <TabsTrigger value="past">
                    Past Elections
                    <Badge variant="secondary" className="ml-2 text-xs">
                      {votes.filter(vote => new Date(vote.election.endDate) <= new Date()).length}
                    </Badge>
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="all" className="space-y-4">
                  {filteredVotes.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-lg">
                      <p className="text-gray-500">No votes match this filter.</p>
                    </div>
                  ) : (
                    filteredVotes.map((vote) => (
                      <VoteCard key={vote.id} vote={vote} />
                    ))
                  )}
                </TabsContent>
                
                <TabsContent value="active" className="space-y-4">
                  {filteredVotes.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-lg">
                      <p className="text-gray-500">You have no votes in active elections.</p>
                    </div>
                  ) : (
                    filteredVotes.map((vote) => (
                      <VoteCard key={vote.id} vote={vote} />
                    ))
                  )}
                </TabsContent>
                
                <TabsContent value="past" className="space-y-4">
                  {filteredVotes.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-lg">
                      <p className="text-gray-500">You have no votes in past elections.</p>
                    </div>
                  ) : (
                    filteredVotes.map((vote) => (
                      <VoteCard key={vote.id} vote={vote} />
                    ))
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function VoteCard({ vote }: { vote: VoteRecord }) {
  const electionEndDate = new Date(vote.election.endDate);
  const isActive = electionEndDate > new Date();
  
  return (
    <Card className="overflow-hidden border border-gray-200 hover:shadow-md transition-shadow">
      <CardHeader className={`pb-4 ${isActive ? 'bg-blue-50' : 'bg-gray-50'}`}>
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <CardTitle className="text-lg">{vote.election.title}</CardTitle>
              <Badge variant={isActive ? "success" : "secondary"} className="text-xs">
                {isActive ? 'Active' : 'Ended'}
              </Badge>
            </div>
            <p className="text-sm text-gray-500">
              Voted on {format(new Date(vote.createdAt), 'MMMM d, yyyy')} at {format(new Date(vote.createdAt), 'h:mm a')}
            </p>
          </div>
          <Link href={`/elections/${vote.election.id}`}>
            <Button variant="ghost" size="sm" className="gap-1">
              View Results
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-12 w-12 border border-gray-200">
            <AvatarImage src={vote.candidate.image || undefined} alt={vote.candidate.name} />
            <AvatarFallback className="bg-blue-100 text-blue-700">{vote.candidate.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <p className="font-medium">{vote.candidate.name}</p>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </div>
            {vote.candidate.party && (
              <p className="text-sm text-gray-500">{vote.candidate.party}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
} 