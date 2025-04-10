import { v2 as cloudinary } from 'cloudinary';

// Configuration Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

interface UploadResponse {
  secure_url: string;
  public_id: string;
}

/**
 * Télécharge un fichier vers Cloudinary
 * @param buffer Buffer du fichier à télécharger
 * @param folder Dossier de destination (optionnel)
 * @returns Objet contenant l'URL sécurisée et l'ID public du fichier
 */
export const uploadToCloudinary = async (
  buffer: Buffer,
  folder = 'election-app'
): Promise<UploadResponse | null> => {
  try {
    if (!process.env.CLOUDINARY_CLOUD_NAME || 
        !process.env.CLOUDINARY_API_KEY || 
        !process.env.CLOUDINARY_API_SECRET) {
      console.error('Cloudinary configuration variables missing');
      return null;
    }

    // Convertir le buffer en base64
    const base64String = buffer.toString('base64');
    const dataURI = `data:image/jpeg;base64,${base64String}`;
    
    // Télécharger l'image
    const result = await new Promise<UploadResponse>((resolve, reject) => {
      cloudinary.uploader.upload(
        dataURI,
        {
          folder,
          resource_type: 'auto',
          transformation: [
            { width: 1000, crop: 'limit' },  // Limiter la taille maximale
            { quality: 'auto:good' },        // Compression automatique
          ],
        },
        (error, result) => {
          if (error) {
            console.error('Cloudinary upload error:', error);
            reject(error);
          } else if (result) {
            resolve({
              secure_url: result.secure_url,
              public_id: result.public_id,
            });
          } else {
            reject(new Error('Cloudinary result undefined'));
          }
        }
      );
    });
    
    return result;
  } catch (error) {
    console.error('Error uploading to Cloudinary:', error);
    return null;
  }
};

export default cloudinary; 