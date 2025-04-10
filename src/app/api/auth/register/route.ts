import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    console.log("Traitement de la demande d'inscription...");
    const formData = await request.formData();
    
    // Extraire les champs textuels
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const voterCardNumber = formData.get('voterCardNumber') as string;
    
    // Extraire les fichiers
    const voterCardImage = formData.get('voterCardImage') as File | null;
    const selfieImage = formData.get('selfieImage') as File | null;
    
    console.log("Données reçues:", { 
      name, 
      email, 
      voterCardNumber,
      hasVoterCardImage: !!voterCardImage,
      voterCardImageType: voterCardImage?.type,
      voterCardImageSize: voterCardImage?.size,
      hasSelfieImage: !!selfieImage,
      selfieImageType: selfieImage?.type,
      selfieImageSize: selfieImage?.size
    });
    
    // Validation des champs obligatoires
    if (!name || !email || !password || !voterCardNumber) {
      return NextResponse.json(
        { message: 'Tous les champs sont obligatoires' },
        { status: 400 }
      );
    }

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: 'Cet email est déjà utilisé' },
        { status: 400 }
      );
    }
    
    // Vérifier si le numéro de carte d'électeur est déjà utilisé
    const existingVoterCard = await prisma.user.findUnique({
      where: { voterCardNumber },
    });

    if (existingVoterCard) {
      return NextResponse.json(
        { message: 'Ce numéro de carte d\'électeur est déjà utilisé' },
        { status: 400 }
      );
    }

    // Hacher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Préparer les données binaires des images
    let voterCardImageData = null;
    let selfieImageData = null;
    
    if (voterCardImage) {
      try {
        console.log("Traitement de l'image de carte d'électeur...");
        // Conversion du fichier en ArrayBuffer puis en Buffer
        const arrayBuffer = await voterCardImage.arrayBuffer();
        voterCardImageData = Buffer.from(arrayBuffer);
        console.log("Image de carte d'électeur convertie avec succès", { 
          size: voterCardImageData.length 
        });
      } catch (error) {
        console.error("Erreur lors du traitement de l'image de carte d'électeur:", error);
        return NextResponse.json(
          { message: 'Erreur lors du traitement de l\'image de carte d\'électeur' },
          { status: 400 }
        );
      }
    }
    
    if (selfieImage) {
      try {
        console.log("Traitement de l'image de selfie...");
        // Conversion du fichier en ArrayBuffer puis en Buffer
        const arrayBuffer = await selfieImage.arrayBuffer();
        selfieImageData = Buffer.from(arrayBuffer);
        console.log("Image de selfie convertie avec succès", { 
          size: selfieImageData.length 
        });
      } catch (error) {
        console.error("Erreur lors du traitement de l'image de selfie:", error);
        return NextResponse.json(
          { message: 'Erreur lors du traitement de l\'image de selfie' },
          { status: 400 }
        );
      }
    }

    console.log("Création de l'utilisateur dans la base de données...");
    
    // Créer l'utilisateur dans la base de données avec les images stockées directement
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        voterCardNumber,
        voterCardImageData: voterCardImageData, // Stockage binaire direct
        imageData: selfieImageData,             // Stockage binaire direct
        role: 'VOTER',
      },
    });
    
    console.log("Utilisateur créé avec succès:", { 
      id: user.id, 
      name: user.name,
      hasVoterCardImage: !!user.voterCardImageData,
      hasSelfieImage: !!user.imageData
    });

    // Ne pas renvoyer le mot de passe et les données binaires
    const { password: _, voterCardImageData: __, imageData: ___, ...userWithoutSensitiveData } = user;

    return NextResponse.json(
      { message: 'Utilisateur créé avec succès', user: userWithoutSensitiveData },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erreur lors de l\'inscription:', error);
    return NextResponse.json(
      { message: 'Une erreur est survenue lors de l\'inscription', error: String(error) },
      { status: 500 }
    );
  }
} 