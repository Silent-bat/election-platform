import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    // Vérifier si l'utilisateur est authentifié et est un administrateur
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    console.log("Récupération de tous les votes (admin)");

    try {
      // Récupérer tous les votes avec leurs relations
      const votes = await prisma.vote.findMany({
        include: {
          election: true,
          candidate: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              voterCardNumber: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      console.log(`${votes.length} votes trouvés au total`);
      return NextResponse.json(votes);
    } catch (dbError) {
      console.error("Erreur base de données:", dbError);
      // En cas d'erreur de base de données, retourner un tableau vide
      // au lieu d'une erreur 500 pour ne pas bloquer l'interface
      return NextResponse.json([]);
    }
  } catch (error) {
    console.error('Erreur lors de la récupération des votes:', error);
    // Retourner un tableau vide au lieu d'une erreur 500
    return NextResponse.json([]);
  }
} 