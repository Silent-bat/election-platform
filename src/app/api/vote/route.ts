import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { sendVoteConfirmationEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { electionId, candidateId } = body;

    // Validate required fields
    if (!electionId || !candidateId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const userId = session.user.id;

    // Check if election exists and is active
    const election = await prisma.election.findUnique({
      where: {
        id: electionId,
        isActive: true,
        endDate: {
          gt: new Date()
        }
      }
    });

    if (!election) {
      return NextResponse.json(
        { error: 'Election not found or inactive' },
        { status: 404 }
      );
    }

    // Check if candidate exists in this election
    const candidate = await prisma.candidate.findUnique({
      where: {
        id: candidateId,
        electionId
      }
    });

    if (!candidate) {
      return NextResponse.json(
        { error: 'Candidate not found in this election' },
        { status: 404 }
      );
    }

    // Check if user has already voted in this election
    const existingVote = await prisma.vote.findUnique({
      where: {
        userId_electionId: {
          userId,
          electionId
        }
      }
    });

    if (existingVote) {
      return NextResponse.json(
        { error: 'You have already voted in this election' },
        { status: 400 }
      );
    }

    // Create the vote
    const vote = await prisma.vote.create({
      data: {
        userId,
        electionId,
        candidateId
      }
    });

    // Send confirmation email
    if (session.user.email) {
      await sendVoteConfirmationEmail(
        session.user.email,
        session.user.name || 'Voter',
        election.title
      );
    }

    return NextResponse.json(vote, { status: 201 });
  } catch (error) {
    console.error('Error casting vote:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 