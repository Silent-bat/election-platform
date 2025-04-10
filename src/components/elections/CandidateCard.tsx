'use client';

import { useState } from 'react';
import { Candidate } from '@prisma/client';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CheckCircle } from 'lucide-react';

interface CandidateCardProps {
  candidate: Candidate;
  onVote: (candidateId: string) => void;
  isVoted: boolean;
  userVotedForThisCandidate: boolean;
  totalVotes: number;
  candidateVotes: number;
  isElectionActive: boolean;
  showResults: boolean;
}

const CandidateCard: React.FC<CandidateCardProps> = ({
  candidate,
  onVote,
  isVoted,
  userVotedForThisCandidate,
  totalVotes,
  candidateVotes,
  isElectionActive,
  showResults
}) => {
  const [isVoting, setIsVoting] = useState(false);

  const votePercentage = totalVotes > 0 ? Math.round((candidateVotes / totalVotes) * 100) : 0;

  const handleVoteClick = async () => {
    setIsVoting(true);
    try {
      await onVote(candidate.id);
    } finally {
      setIsVoting(false);
    }
  };

  return (
    <Card className={`h-full flex flex-col ${userVotedForThisCandidate ? 'border-green-500 border-2' : ''}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={candidate.image || undefined} alt={candidate.name} />
            <AvatarFallback>{candidate.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-xl">{candidate.name}</CardTitle>
            {candidate.party && <p className="text-sm text-gray-500">{candidate.party}</p>}
          </div>
          {userVotedForThisCandidate && (
            <CheckCircle className="ml-auto text-green-500 h-6 w-6" />
          )}
        </div>
      </CardHeader>
      <CardContent className="py-2 flex-grow">
        {candidate.description && <p className="text-gray-700">{candidate.description}</p>}
        
        {showResults && (
          <div className="mt-4">
            <div className="text-sm font-medium flex justify-between mb-1">
              <span>Votes:</span>
              <span>{candidateVotes} ({votePercentage}%)</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div 
                className="bg-blue-600 h-2.5 rounded-full" 
                style={{ width: `${votePercentage}%` }}
              />
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter>
        {isElectionActive && !isVoted && (
          <Button 
            onClick={handleVoteClick} 
            disabled={isVoting}
            className="w-full"
          >
            {isVoting ? 'Submitting Vote...' : 'Vote for this Candidate'}
          </Button>
        )}
        {userVotedForThisCandidate && (
          <div className="w-full text-center text-green-600 text-sm font-medium">
            You voted for this candidate
          </div>
        )}
      </CardFooter>
    </Card>
  );
};

export default CandidateCard; 