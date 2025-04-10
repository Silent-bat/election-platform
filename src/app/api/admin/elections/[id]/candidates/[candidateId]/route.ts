import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Get a specific candidate (admin only)
export async function GET(
  request: NextRequest,
  context: { params: { id: string, candidateId: string } }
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

    const { id: electionId, candidateId } = context.params;

    // Check if candidate exists and belongs to the specified election
    const candidate = await prisma.candidate.findUnique({
      where: {
        id: candidateId,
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

    if (!candidate) {
      return NextResponse.json(
        { error: 'Candidate not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(candidate);
  } catch (error) {
    console.error('Error fetching candidate:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Update a specific candidate (admin only)
export async function PUT(
  request: NextRequest,
  context: { params: { id: string, candidateId: string } }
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

    const { id: electionId, candidateId } = context.params;
    const body = await request.json();
    const { name, party, description, image } = body;

    // Validate required fields
    if (!name) {
      return NextResponse.json(
        { error: 'Candidate name is required' },
        { status: 400 }
      );
    }

    // Check if candidate exists and belongs to the specified election
    const candidate = await prisma.candidate.findUnique({
      where: {
        id: candidateId,
        electionId
      }
    });

    if (!candidate) {
      return NextResponse.json(
        { error: 'Candidate not found' },
        { status: 404 }
      );
    }

    // Update the candidate
    const updatedCandidate = await prisma.candidate.update({
      where: {
        id: candidateId
      },
      data: {
        name,
        party,
        description,
        image
      }
    });

    return NextResponse.json(updatedCandidate);
  } catch (error) {
    console.error('Error updating candidate:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Delete a specific candidate (admin only)
export async function DELETE(
  request: NextRequest,
  context: { params: { id: string, candidateId: string } }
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

    const { id: electionId, candidateId } = context.params;

    // Check if candidate exists and belongs to the specified election
    const candidate = await prisma.candidate.findUnique({
      where: {
        id: candidateId,
        electionId
      }
    });

    if (!candidate) {
      return NextResponse.json(
        { error: 'Candidate not found' },
        { status: 404 }
      );
    }

    // Check if candidate has votes
    const voteCount = await prisma.vote.count({
      where: {
        candidateId
      }
    });

    if (voteCount > 0) {
      return NextResponse.json(
        { error: 'Cannot delete a candidate that has votes' },
        { status: 400 }
      );
    }

    // Delete the candidate
    await prisma.candidate.delete({
      where: {
        id: candidateId
      }
    });

    return NextResponse.json(
      { message: 'Candidate deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting candidate:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 