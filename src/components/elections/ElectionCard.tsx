'use client';

import { useState } from 'react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { Election, Candidate } from '@prisma/client';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, Users, Vote, ChevronRight } from 'lucide-react';

type ElectionWithStatus = Election & {
  hasVoted: boolean;
  userVote: string | null;
  candidates: Candidate[];
  _count: {
    votes: number;
  };
};

const ElectionCard = ({ 
  election 
}: { 
  election: ElectionWithStatus 
}) => {
  const now = new Date();
  const startDate = new Date(election.startDate);
  const endDate = new Date(election.endDate);
  
  const isActive = endDate > now;
  const hasStarted = startDate <= now;
  const isUpcoming = startDate > now;
  const isEnded = endDate < now;
  
  const candidateCount = election.candidates.length;
  const totalVotes = election._count.votes;
  
  const timeLeft = isActive 
    ? formatDistanceToNow(endDate, { addSuffix: true }) 
    : 'Ended';

  // Calculate progress for timeline
  const totalDurationMs = endDate.getTime() - startDate.getTime();
  let progressPercent = 0;
  
  if (isUpcoming) {
    progressPercent = 0;
  } else if (isEnded) {
    progressPercent = 100;
  } else {
    const elapsedMs = now.getTime() - startDate.getTime();
    progressPercent = Math.min(100, Math.max(0, (elapsedMs / totalDurationMs) * 100));
  }
  
  const getStatusBadge = () => {
    if (isUpcoming) {
      return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">Upcoming</Badge>;
    }
    if (hasStarted && isActive) {
      return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">Active</Badge>;
    }
    return <Badge variant="outline" className="bg-gray-100 text-gray-800 border-gray-300">Ended</Badge>;
  };

  return (
    <Card className="h-full flex flex-col hover:shadow-md transition-shadow overflow-hidden">
      <div className="h-2 bg-gray-100 w-full">
        <div 
          className={`h-full ${
            isUpcoming ? 'bg-yellow-400' : 
            isActive ? 'bg-green-500' : 
            'bg-gray-400'
          }`} 
          style={{ width: `${progressPercent}%` }}
        />
      </div>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <CardTitle className="text-xl font-bold mb-1">{election.title}</CardTitle>
          {getStatusBadge()}
        </div>
        <CardDescription className="line-clamp-2">
          {election.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-4 pb-0">
        <div className="grid grid-cols-2 gap-y-3 text-sm text-gray-600">
          <div className="flex items-center">
            <Calendar className="h-4 w-4 mr-2 text-gray-400" />
            <span>{formatDistanceToNow(startDate, { addSuffix: true })}</span>
          </div>
          <div className="flex items-center">
            <Clock className="h-4 w-4 mr-2 text-gray-400" />
            <span>{isActive ? 'Ends ' : 'Ended '}{timeLeft}</span>
          </div>
          <div className="flex items-center">
            <Users className="h-4 w-4 mr-2 text-gray-400" />
            <span>{candidateCount} candidate{candidateCount !== 1 ? 's' : ''}</span>
          </div>
          <div className="flex items-center">
            <Vote className="h-4 w-4 mr-2 text-gray-400" />
            <span>{totalVotes} vote{totalVotes !== 1 ? 's' : ''}</span>
          </div>
        </div>
        
        {election.hasVoted && (
          <div className="bg-green-50 text-green-700 px-3 py-2 rounded-md text-sm flex items-center">
            <Vote className="h-4 w-4 mr-2" />
            You've already voted
          </div>
        )}
      </CardContent>
      <CardFooter className="pt-4">
        <Link href={`/elections/${election.id}`} className="w-full">
          <Button 
            variant={hasStarted && isActive && !election.hasVoted ? "default" : "outline"} 
            className="w-full group"
          >
            {!hasStarted
              ? "View Details"
              : election.hasVoted
              ? "View Results"
              : isActive
              ? "Vote Now"
              : "View Results"
            }
            <ChevronRight className="ml-1 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
};

export default ElectionCard; 