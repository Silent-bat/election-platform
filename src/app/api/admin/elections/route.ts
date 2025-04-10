import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Get all elections
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and is an admin
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const elections = await prisma.election.findMany({
      include: {
        candidates: true,
        _count: {
          select: {
            votes: true
          }
        }
      },
      orderBy: {
        startDate: 'desc'
      }
    });

    return NextResponse.json(elections);
  } catch (error) {
    console.error('Error getting elections:', error);
    return NextResponse.json(
      { error: 'An error occurred while fetching elections' },
      { status: 500 }
    );
  }
}

// Create a new election
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and is an admin
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const data = await request.json();
    
    // Validate required fields
    const requiredFields = ['title', 'description', 'startDate', 'endDate'];
    for (const field of requiredFields) {
      if (!data[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    // Validate dates
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);
    
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return NextResponse.json(
        { error: 'Invalid date format' },
        { status: 400 }
      );
    }
    
    if (endDate <= startDate) {
      return NextResponse.json(
        { error: 'End date must be after start date' },
        { status: 400 }
      );
    }

    // Create election with candidates if provided
    const election = await prisma.election.create({
      data: {
        title: data.title,
        description: data.description,
        startDate,
        endDate,
        isActive: data.isActive ?? true,
        candidates: {
          create: Array.isArray(data.candidates) 
            ? data.candidates.map((candidate: any) => ({
                name: candidate.name,
                bio: candidate.bio || '',
                imageUrl: candidate.imageUrl || '',
              }))
            : [],
        },
      },
      include: {
        candidates: true,
      },
    });

    return NextResponse.json(election, { status: 201 });
  } catch (error) {
    console.error('Error creating election:', error);
    return NextResponse.json(
      { error: 'An error occurred while creating the election' },
      { status: 500 }
    );
  }
} 