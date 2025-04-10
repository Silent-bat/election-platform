import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    // Vérifier si l'utilisateur est authentifié
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    // Récupérer toutes les élections avec leurs candidats et le nombre de votes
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
    console.error('Erreur lors de la récupération des élections:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la récupération des élections' },
      { status: 500 }
    );
  }
} 