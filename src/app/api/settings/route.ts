import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Récupérer les paramètres utilisateur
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

    // Récupérer les paramètres utilisateur depuis la base de données
    // Si les paramètres n'existent pas encore, on retourne des valeurs par défaut
    const userSettings = await prisma.userSettings.findUnique({
      where: {
        userId
      }
    });

    if (!userSettings) {
      // Valeurs par défaut si aucun paramètre n'existe
      return NextResponse.json({
        notificationsEnabled: true,
        darkMode: false,
        language: 'fr',
        name: session.user.name,
        email: session.user.email
      });
    }

    // Ajouter les informations de profil à la réponse
    return NextResponse.json({
      ...userSettings,
      name: session.user.name,
      email: session.user.email
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des paramètres:', error);
    return NextResponse.json(
      { error: 'Une erreur interne est survenue' },
      { status: 500 }
    );
  }
}

// Mettre à jour les paramètres utilisateur
export async function PUT(request: Request) {
  try {
    console.log("Début de traitement PUT /api/settings");
    
    const session = await getServerSession(authOptions);
    console.log("Session récupérée:", session?.user?.id);
    
    // Vérifier si l'utilisateur est authentifié
    if (!session?.user) {
      console.log("Utilisateur non authentifié");
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    
    // Récupérer les données du corps de la requête
    const data = await request.json();
    console.log("Données reçues:", data);
    
    try {
      // Ne mettre à jour que les préférences utilisateur, pas le profil
      console.log("Tentative de mise à jour des paramètres utilisateur");
      
      // Extraire uniquement les préférences
      const preferences = {
        notificationsEnabled: data.notificationsEnabled !== undefined ? data.notificationsEnabled : true,
        darkMode: data.darkMode !== undefined ? data.darkMode : false,
        language: data.language || 'fr'
      };
      
      console.log("Préférences à mettre à jour:", preferences);
      
      // Mettre à jour ou créer les paramètres de l'utilisateur
      const updatedSettings = await prisma.userSettings.upsert({
        where: {
          userId
        },
        update: preferences,
        create: {
          userId,
          ...preferences
        }
      });
      
      console.log("Paramètres utilisateur mis à jour:", updatedSettings);

      // Retourner les préférences mises à jour avec les données de profil
      return NextResponse.json({
        ...updatedSettings,
        name: session.user.name,
        email: session.user.email
      });
    } catch (prismaError) {
      console.error("Erreur Prisma lors de la mise à jour:", prismaError);
      return NextResponse.json(
        { error: 'Erreur de base de données: ' + (prismaError as Error).message },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Erreur globale lors de la mise à jour des paramètres:', error);
    return NextResponse.json(
      { error: 'Une erreur interne est survenue: ' + (error as Error).message },
      { status: 500 }
    );
  }
} 