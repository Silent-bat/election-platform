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

    // Récupérer le nombre total d'utilisateurs
    const totalUsers = await prisma.user.count({
      where: {
        role: 'VOTER'
      }
    });

    // Récupérer le nombre d'utilisateurs enregistrés la semaine dernière
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    const recentUsers = await prisma.user.count({
      where: {
        createdAt: {
          gte: oneWeekAgo
        }
      }
    });

    // Récupérer le nombre total d'élections
    const totalElections = await prisma.election.count();

    // Récupérer le nombre d'élections actives
    const now = new Date();
    
    const activeElections = await prisma.election.count({
      where: {
        startDate: {
          lte: now
        },
        endDate: {
          gte: now
        },
        isActive: true
      }
    });

    // Récupérer le nombre total de votes
    const totalVotes = await prisma.vote.count();

    // Calculer le taux de participation
    const participationRate = totalUsers > 0 ? Math.round((totalVotes / totalUsers) * 100) : 0;

    // Récupérer les inscriptions d'utilisateurs par jour pour les 30 derniers jours
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const userRegistrationsByDay = await prisma.$queryRaw`
      SELECT 
        DATE(u."createdAt") as date,
        COUNT(*) as count
      FROM 
        "User" u
      WHERE 
        u."createdAt" >= ${thirtyDaysAgo}
      GROUP BY 
        DATE(u."createdAt")
      ORDER BY 
        date ASC
    `;

    // Récupérer les votes par élection
    const votesByElection = await prisma.vote.groupBy({
      by: ['electionId'],
      _count: {
        id: true
      }
    });

    // Enrichir avec les titres des élections
    const electionsData = await prisma.election.findMany({
      select: {
        id: true,
        title: true
      }
    });

    const electionsMap = new Map(electionsData.map(e => [e.id, e.title]));
    
    const votesByElectionWithTitles = votesByElection.map(item => ({
      electionId: item.electionId,
      electionTitle: electionsMap.get(item.electionId) || 'Unknown Election',
      count: item._count.id
    }));

    const stats = {
      totalUsers,
      recentUsers,
      totalElections,
      activeElections,
      totalVotes,
      participationRate,
      userRegistrationsByDay,
      votesByElection: votesByElectionWithTitles
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la récupération des statistiques' },
      { status: 500 }
    );
  }
} 