import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import { prisma } from '@/lib/db';
import { uploadImage } from '@/lib/cloudinary';
import { sendWelcomeEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password, voterCardNumber, voterCardImage, identityImage } = body;

    // Validate required fields
    if (!name || !email || !password || !voterCardNumber) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { voterCardNumber }
        ]
      }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists with this email or voter card number' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Upload images if provided
    let voterCardImageUrl = null;
    let identityImageUrl = null;

    if (voterCardImage) {
      voterCardImageUrl = await uploadImage(voterCardImage, 'election/voter-cards');
    }

    if (identityImage) {
      identityImageUrl = await uploadImage(identityImage, 'election/identity');
    }

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        voterCardNumber,
        voterCardImage: voterCardImageUrl,
        identityImage: identityImageUrl,
      }
    });

    // Send welcome email
    await sendWelcomeEmail(email, name);

    // Return success response without password
    const { password: _, ...userWithoutPassword } = user;
    return NextResponse.json(userWithoutPassword, { status: 201 });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 