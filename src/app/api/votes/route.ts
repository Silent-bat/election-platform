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

    const userId = session.user.id;
    console.log("Récupération des votes pour l'utilisateur:", userId);

    try {
      // Récupérer les votes de l'utilisateur
      const votes = await prisma.vote.findMany({
        where: {
          userId
        },
        include: {
          election: true,
          candidate: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      console.log(`${votes.length} votes trouvés pour l'utilisateur`);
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