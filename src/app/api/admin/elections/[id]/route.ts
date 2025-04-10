import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Get a specific election by ID (admin only)
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'You must be logged in to view this election' },
        { status: 401 }
      );
    }

    if (session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'You must be an admin to view this election' },
        { status: 403 }
      );
    }

    // Use destructuring to avoid the NextJS warning about params.id
    const { id: electionId } = params;
    
    const election = await prisma.election.findUnique({
      where: { id: electionId },
      include: {
        candidates: true,
        _count: {
          select: { votes: true }
        }
      }
    });

    if (!election) {
      return NextResponse.json(
        { error: 'Election not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(election);
  } catch (error) {
    console.error('Error fetching election:', error);
    return NextResponse.json(
      { error: 'Failed to fetch election' },
      { status: 500 }
    );
  }
}

// Update an election (admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'You must be logged in to update an election' },
        { status: 401 }
      );
    }

    if (session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'You must be an admin to update an election' },
        { status: 403 }
      );
    }

    // Use destructuring to avoid the NextJS warning about params.id
    const { id: electionId } = params;
    const data = await request.json();
    
    const { title, description, startDate, endDate } = data;
    
    if (!title || !description || !startDate || !endDate) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if election exists
    const existingElection = await prisma.election.findUnique({
      where: { id: electionId }
    });

    if (!existingElection) {
      return NextResponse.json(
        { error: 'Election not found' },
        { status: 404 }
      );
    }
    
    const updatedElection = await prisma.election.update({
      where: { id: electionId },
      data: {
        title,
        description,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      }
    });

    return NextResponse.json(updatedElection);
  } catch (error) {
    console.error('Error updating election:', error);
    return NextResponse.json(
      { error: 'Failed to update election' },
      { status: 500 }
    );
  }
}

// Delete an election (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'You must be logged in to delete an election' },
        { status: 401 }
      );
    }

    if (session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'You must be an admin to delete an election' },
        { status: 403 }
      );
    }

    // Use destructuring to avoid the NextJS warning about params.id
    const { id: electionId } = params;
    
    // Check if election exists
    const existingElection = await prisma.election.findUnique({
      where: { id: electionId }
    });

    if (!existingElection) {
      return NextResponse.json(
        { error: 'Election not found' },
        { status: 404 }
      );
    }
    
    await prisma.election.delete({
      where: { id: electionId }
    });

    return NextResponse.json({ message: 'Election deleted successfully' });
  } catch (error) {
    console.error('Error deleting election:', error);
    return NextResponse.json(
      { error: 'Failed to delete election' },
      { status: 500 }
    );
  }
} 