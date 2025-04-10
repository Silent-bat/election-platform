import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Types d'images supportés
type ImageType = 'profile' | 'voter-card';

/**
 * API pour récupérer les images stockées dans la base de données
 * GET /api/images/[type]/[id]
 * où type est 'profile' ou 'voter-card' et id est l'ID de l'utilisateur
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { type: string; id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    const { type, id } = params;
    
    // Vérifier si l'utilisateur est authentifié
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    // Vérifier si l'utilisateur a accès à cette image
    const isAdmin = session.user.role === 'ADMIN';
    const isOwnImage = session.user.id === id;
    
    if (!isAdmin && !isOwnImage) {
      return NextResponse.json(
        { error: 'Vous n\'avez pas accès à cette image' },
        { status: 403 }
      );
    }
    
    // Récupérer l'utilisateur
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        imageData: true,
        voterCardImageData: true,
      },
    });
    
    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }
    
    // Récupérer l'image selon le type
    let imageData: Buffer | null = null;
    let contentType = 'image/jpeg'; // Par défaut
    
    if (type === 'profile' && user.imageData) {
      imageData = user.imageData;
    } else if (type === 'voter-card' && user.voterCardImageData) {
      imageData = user.voterCardImageData;
    }
    
    if (!imageData) {
      return NextResponse.json(
        { error: 'Image non trouvée' },
        { status: 404 }
      );
    }
    
    // Retourner l'image directement
    return new NextResponse(imageData, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400', // Cache pour 24h
      },
    });
    
  } catch (error) {
    console.error('Error fetching image:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 