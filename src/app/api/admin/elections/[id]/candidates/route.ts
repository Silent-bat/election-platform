import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Get all candidates for a specific election (admin only)
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and is an admin
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const electionId = params.id;

    // Check if election exists
    const election = await prisma.election.findUnique({
      where: {
        id: electionId
      }
    });

    if (!election) {
      return NextResponse.json(
        { error: 'Election not found' },
        { status: 404 }
      );
    }

    // Get candidates with vote counts
    const candidates = await prisma.candidate.findMany({
      where: {
        electionId
      },
      include: {
        _count: {
          select: {
            votes: true
          }
        }
      }
    });

    return NextResponse.json(candidates);
  } catch (error) {
    console.error('Error fetching candidates:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Add new candidate to an election (admin only)
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and is an admin
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const electionId = params.id;
    const body = await request.json();
    const { name, party, description, image } = body;

    // Validate required fields
    if (!name) {
      return NextResponse.json(
        { error: 'Candidate name is required' },
        { status: 400 }
      );
    }

    // Check if election exists
    const election = await prisma.election.findUnique({
      where: {
        id: electionId
      }
    });

    if (!election) {
      return NextResponse.json(
        { error: 'Election not found' },
        { status: 404 }
      );
    }

    // Create new candidate
    const candidate = await prisma.candidate.create({
      data: {
        name,
        party,
        description,
        image,
        electionId
      }
    });

    return NextResponse.json(candidate, { status: 201 });
  } catch (error) {
    console.error('Error creating candidate:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Update or delete multiple candidates in batch (admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and is an admin
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const electionId = params.id;
    const body = await request.json();
    const { candidates } = body;

    // Validate request body
    if (!Array.isArray(candidates)) {
      return NextResponse.json(
        { error: 'Invalid request format' },
        { status: 400 }
      );
    }

    // Check if election exists
    const election = await prisma.election.findUnique({
      where: {
        id: electionId
      },
      include: {
        candidates: true
      }
    });

    if (!election) {
      return NextResponse.json(
        { error: 'Election not found' },
        { status: 404 }
      );
    }

    // Process candidates in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Get existing candidate IDs
      const existingCandidateIds = election.candidates.map(c => c.id);
      
      // Delete candidates that are in the existing list but not in the new list
      for (const candidateId of existingCandidateIds) {
        const stillExists = candidates.some(c => c.id === candidateId);
        if (!stillExists) {
          // Check if candidate has votes before deleting
          const voteCount = await tx.vote.count({
            where: {
              candidateId
            }
          });
          
          if (voteCount > 0) {
            throw new Error(`Cannot delete candidate ${candidateId} as they have votes`);
          }
          
          await tx.candidate.delete({
            where: {
              id: candidateId
            }
          });
        }
      }
      
      // Update existing candidates or create new ones
      const updatedCandidates = [];
      for (const candidate of candidates) {
        if (candidate.id && existingCandidateIds.includes(candidate.id)) {
          // Update existing candidate
          const updated = await tx.candidate.update({
            where: {
              id: candidate.id,
              electionId // Ensure candidate belongs to this election
            },
            data: {
              name: candidate.name,
              party: candidate.party,
              description: candidate.description,
              image: candidate.image
            }
          });
          updatedCandidates.push(updated);
        } else if (!candidate.id) {
          // Create new candidate
          const created = await tx.candidate.create({
            data: {
              name: candidate.name,
              party: candidate.party,
              description: candidate.description,
              image: candidate.image,
              electionId
            }
          });
          updatedCandidates.push(created);
        }
      }
      
      return updatedCandidates;
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error updating candidates:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
} 