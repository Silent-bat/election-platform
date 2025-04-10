'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { format } from 'date-fns';
import { 
  Calendar, Clock, Users, Vote, Search, 
  ChevronRight, Filter, SlidersHorizontal, ArrowUpDown
} from 'lucide-react';
import ElectionCard from '@/components/elections/ElectionCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function ElectionsPage() {
  const [elections, setElections] = useState<any[]>([]);
  const [featuredElection, setFeaturedElection] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'upcoming' | 'ended'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'title' | 'votes'>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    fetchElections();
  }, []);

  useEffect(() => {
    // Set the featured election to the first active one, or the first one if none are active
    if (elections.length > 0) {
      const activeElections = elections.filter(election => {
        const now = new Date();
        const startDate = new Date(election.startDate);
        const endDate = new Date(election.endDate);
        return startDate <= now && endDate >= now;
      });
      
      setFeaturedElection(activeElections[0] || elections[0]);
    }
  }, [elections]);

  const fetchElections = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/elections');
      setElections(response.data);
    } catch (error: any) {
      console.error('Error fetching elections:', error);
      
      // Ajout d'un message d'erreur plus détaillé
      let errorMessage = 'Failed to load elections. Please try again later.';
      
      if (error.response) {
        // La requête a été faite et le serveur a répondu avec un code d'état
        console.log('Error response data:', error.response.data);
        console.log('Error response status:', error.response.status);
        
        if (error.response.status === 401) {
          errorMessage = 'You need to be logged in to view elections. Please log in.';
        } else if (error.response.status === 403) {
          errorMessage = 'You do not have permission to view these elections.';
        }
      } else if (error.request) {
        // La requête a été faite mais pas de réponse
        console.log('Error request:', error.request);
        errorMessage = 'No response from server. Please check your connection.';
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const filteredAndSearchedElections = elections
    .filter((election) => {
      // Apply status filter
      const now = new Date();
      const startDate = new Date(election.startDate);
      const endDate = new Date(election.endDate);

      const statusMatch = filter === 'all' ? true :
        filter === 'active' ? (startDate <= now && endDate >= now) :
        filter === 'upcoming' ? startDate > now :
        endDate < now;

      // Apply search filter
      const searchMatch = searchQuery === '' ? true :
        election.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        election.description.toLowerCase().includes(searchQuery.toLowerCase());

      return statusMatch && searchMatch;
    })
    .sort((a, b) => {
      // Apply sorting
      if (sortBy === 'date') {
        const dateA = new Date(sortDirection === 'asc' ? a.startDate : a.endDate);
        const dateB = new Date(sortDirection === 'asc' ? b.startDate : b.endDate);
        return sortDirection === 'asc' ? 
          dateA.getTime() - dateB.getTime() : 
          dateB.getTime() - dateA.getTime();
      } 
      
      if (sortBy === 'title') {
        return sortDirection === 'asc' ? 
          a.title.localeCompare(b.title) : 
          b.title.localeCompare(a.title);
      }
      
      // Sort by votes
      return sortDirection === 'asc' ? 
        a._count.votes - b._count.votes : 
        b._count.votes - a._count.votes;
    });

  // Group elections by status for tabs
  const activeElections = filteredAndSearchedElections.filter(election => {
    const now = new Date();
    const startDate = new Date(election.startDate);
    const endDate = new Date(election.endDate);
    return startDate <= now && endDate >= now;
  });

  const upcomingElections = filteredAndSearchedElections.filter(election => {
    const now = new Date();
    const startDate = new Date(election.startDate);
    return startDate > now;
  });

  const endedElections = filteredAndSearchedElections.filter(election => {
    const now = new Date();
    const endDate = new Date(election.endDate);
    return endDate < now;
  });

  const getElectionTimeInfo = (election: any) => {
    const now = new Date();
    const startDate = new Date(election.startDate);
    const endDate = new Date(election.endDate);
    const isActive = startDate <= now && endDate >= now;
    const isUpcoming = startDate > now;
    
    if (isUpcoming) {
      const days = Math.ceil((startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return `Starts in ${days} day${days !== 1 ? 's' : ''}`;
    } else if (isActive) {
      const days = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return `${days} day${days !== 1 ? 's' : ''} remaining`;
    } else {
      return 'Election ended';
    }
  };

  const toggleSortDirection = () => {
    setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
          <p className="mt-6 text-gray-600">Loading elections...</p>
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
            onClick={fetchElections}
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Featured Election Banner */}
      {featuredElection && (
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-10 md:py-16">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
              <div className="mb-6 md:mb-0 md:mr-8">
                <div className="flex items-center mb-2">
                  <Badge variant="secondary" className="bg-white/20 text-white border-0">
                    {new Date(featuredElection.startDate) > new Date() 
                      ? 'Upcoming' 
                      : new Date(featuredElection.endDate) > new Date() 
                        ? 'Active' 
                        : 'Ended'}
                  </Badge>
                  {new Date(featuredElection.startDate) <= new Date() && 
                   new Date(featuredElection.endDate) >= new Date() && (
                    <Badge variant="secondary" className="ml-2 bg-green-500 text-white border-0">
                      Featured
                    </Badge>
                  )}
                </div>
                <h1 className="text-2xl md:text-3xl font-bold mb-2">{featuredElection.title}</h1>
                <p className="text-blue-100 mb-4 max-w-xl">{featuredElection.description}</p>
                <div className="flex flex-wrap gap-4 mb-4">
                  <div className="flex items-center text-blue-100">
                    <Calendar className="w-4 h-4 mr-1" />
                    <span className="text-sm">
                      {format(new Date(featuredElection.startDate), 'MMM d, yyyy')} - {format(new Date(featuredElection.endDate), 'MMM d, yyyy')}
                    </span>
                  </div>
                  <div className="flex items-center text-blue-100">
                    <Clock className="w-4 h-4 mr-1" />
                    <span className="text-sm">{getElectionTimeInfo(featuredElection)}</span>
                  </div>
                  <div className="flex items-center text-blue-100">
                    <Users className="w-4 h-4 mr-1" />
                    <span className="text-sm">{featuredElection.candidates.length} candidates</span>
                  </div>
                  <div className="flex items-center text-blue-100">
                    <Vote className="w-4 h-4 mr-1" />
                    <span className="text-sm">{featuredElection._count.votes} votes cast</span>
                  </div>
                </div>
              </div>
              <Link href={`/elections/${featuredElection.id}`}>
                <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50">
                  {new Date(featuredElection.startDate) > new Date() 
                    ? 'View Details' 
                    : featuredElection.hasVoted 
                      ? 'View Results' 
                      : 'Vote Now'}
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          <h2 className="text-xl font-bold mb-6">Find Elections</h2>
          
          {/* Search and filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Search elections..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="flex gap-2">
                    <Filter className="h-4 w-4" />
                    <span>Status: {filter.charAt(0).toUpperCase() + filter.slice(1)}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setFilter('all')}>
                    All Elections
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilter('active')}>
                    Active Only
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilter('upcoming')}>
                    Upcoming Only
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilter('ended')}>
                    Ended Only
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="flex gap-2">
                    <SlidersHorizontal className="h-4 w-4" />
                    <span>Sort</span>
                    <ArrowUpDown 
                      className={`h-4 w-4 transition-transform ${
                        sortDirection === 'desc' ? 'rotate-180' : ''
                      }`} 
                    />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => { setSortBy('date'); toggleSortDirection(); }}>
                    Date {sortBy === 'date' && (sortDirection === 'asc' ? '(Oldest first)' : '(Newest first)')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => { setSortBy('title'); toggleSortDirection(); }}>
                    Title {sortBy === 'title' && (sortDirection === 'asc' ? '(A-Z)' : '(Z-A)')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => { setSortBy('votes'); toggleSortDirection(); }}>
                    Popularity {sortBy === 'votes' && (sortDirection === 'asc' ? '(Least votes)' : '(Most votes)')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          
          {/* Results count */}
          <p className="text-gray-500 mb-4">
            Showing {filteredAndSearchedElections.length} election{filteredAndSearchedElections.length !== 1 ? 's' : ''}
          </p>
          
          {/* Tabs */}
          <Tabs defaultValue={filter === 'all' ? 'all' : filter} className="mb-0">
            <TabsList className="mb-6">
              <TabsTrigger 
                value="all" 
                onClick={() => setFilter('all')}
                className="relative"
              >
                All
                <Badge variant="secondary" className="ml-2 text-xs">
                  {filteredAndSearchedElections.length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger 
                value="active" 
                onClick={() => setFilter('active')}
                className="relative"
              >
                Active
                <Badge variant="secondary" className="ml-2 text-xs">
                  {activeElections.length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger 
                value="upcoming" 
                onClick={() => setFilter('upcoming')}
                className="relative"
              >
                Upcoming
                <Badge variant="secondary" className="ml-2 text-xs">
                  {upcomingElections.length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger 
                value="ended" 
                onClick={() => setFilter('ended')}
                className="relative"
              >
                Past
                <Badge variant="secondary" className="ml-2 text-xs">
                  {endedElections.length}
                </Badge>
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="m-0">
              {filteredAndSearchedElections.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <p className="text-gray-500">No elections found matching your criteria.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredAndSearchedElections.map((election) => (
                    <ElectionCard key={election.id} election={election} />
                  ))}
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="active" className="m-0">
              {activeElections.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <p className="text-gray-500">No active elections available at the moment.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {activeElections.map((election) => (
                    <ElectionCard key={election.id} election={election} />
                  ))}
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="upcoming" className="m-0">
              {upcomingElections.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <p className="text-gray-500">No upcoming elections available at the moment.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {upcomingElections.map((election) => (
                    <ElectionCard key={election.id} election={election} />
                  ))}
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="ended" className="m-0">
              {endedElections.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <p className="text-gray-500">No past elections available.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {endedElections.map((election) => (
                    <ElectionCard key={election.id} election={election} />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}