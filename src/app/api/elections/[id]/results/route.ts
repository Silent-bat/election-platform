import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Récupérer l'élection avec ses candidats
    const election = await prisma.election.findUnique({
      where: {
        id: params.id,
      },
      include: {
        candidates: true,
      },
    });

    if (!election) {
      return NextResponse.json(
        { error: "L'élection n'a pas été trouvée" },
        { status: 404 }
      );
    }

    // Vérifier si l'élection est terminée
    const now = new Date();
    const endDate = new Date(election.endDate);

    // Nous supprimons cette vérification pour permettre l'accès aux résultats même pendant l'élection
    // if (now < endDate) {
    //   return NextResponse.json(
    //     { error: "Les résultats ne sont disponibles qu'une fois l'élection terminée" },
    //     { status: 403 }
    //   );
    // }

    // Récupérer le nombre total de votes pour cette élection
    const totalVotesCount = await prisma.vote.count({
      where: {
        electionId: params.id,
      }
    });

    // Récupérer le nombre total d'utilisateurs (pour calculer le taux de participation)
    const totalUsers = await prisma.user.count({
      where: {
        role: 'VOTER'
      }
    });

    // Calculer les votes par candidat
    const votesPerCandidate = await prisma.vote.groupBy({
      by: ['candidateId'],
      where: {
        electionId: params.id,
      },
      _count: {
        id: true,
      },
    });

    // Pour éviter les problèmes avec la requête SQL raw, utilisons groupBy de Prisma
    let votesByDay = [];
    try {
      // Obtenir les votes par jour pour le graphique d'évolution en utilisant groupBy
      const votesData = await prisma.vote.findMany({
        where: {
          electionId: params.id,
        },
        select: {
          createdAt: true,
        },
      });
      
      // Transformer les résultats pour le format attendu
      const votesByDayMap = votesData.reduce((acc, vote) => {
        const date = new Date(vote.createdAt).toISOString().split('T')[0]; // YYYY-MM-DD
        acc[date] = (acc[date] || 0) + 1;
        return acc;
      }, {});
      
      votesByDay = Object.entries(votesByDayMap).map(([date, count]) => ({
        date,
        votes: count,
      })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    } catch (error) {
      console.error('Erreur lors de la récupération des votes par jour:', error);
      // En cas d'erreur, on continue avec un tableau vide
      votesByDay = [];
    }

    // Enrichir les candidats avec leur nombre de votes
    const candidatesWithVotes = election.candidates.map(candidate => {
      const voteInfo = votesPerCandidate.find(v => v.candidateId === candidate.id);
      return {
        ...candidate,
        votes: voteInfo ? voteInfo._count.id : 0,
      };
    });

    // Calculer le taux de participation
    const participationRate = totalUsers > 0 ? (totalVotesCount / totalUsers) * 100 : 0;

    // Formatage de la réponse
    const formattedElection = {
      ...election,
      candidates: candidatesWithVotes,
      totalVotes: totalVotesCount,
      participationRate,
      totalVoters: totalUsers,
      votesByDay,
    };

    return NextResponse.json(formattedElection);
  } catch (error) {
    console.error('Erreur lors de la récupération des résultats:', error);
    return NextResponse.json(
      { error: "Une erreur s'est produite lors de la récupération des résultats" },
      { status: 500 }
    );
  }
} 