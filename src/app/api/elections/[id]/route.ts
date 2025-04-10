import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    // Use destructuring to avoid the NextJS warning about params.id
    const { id: electionId } = params;
    
    // Check if user is authenticated
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get election with candidates and votes
    const election = await prisma.election.findUnique({
      where: {
        id: electionId
      },
      include: {
        candidates: true,
        votes: {
          include: {
            candidate: true
          }
        }
      }
    });

    if (!election) {
      return NextResponse.json(
        { error: 'Election not found' },
        { status: 404 }
      );
    }

    // Check if the user has already voted
    const userId = session.user.id;
    const userVote = await prisma.vote.findUnique({
      where: {
        userId_electionId: {
          userId,
          electionId
        }
      }
    });

    // Return election with user vote status
    return NextResponse.json({
      ...election,
      hasVoted: !!userVote,
      userVote: userVote ? userVote.candidateId : null
    });
  } catch (error) {
    console.error('Error fetching election:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 