'use client';

import { useState, useRef } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Camera, Upload } from 'lucide-react';
import Image from 'next/image';

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB - taille réduite pour stockage en base de données
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const formSchema = z.object({
  name: z.string().min(2, { message: 'Le nom doit contenir au moins 2 caractères' }),
  email: z.string().email({ message: 'Email invalide' }),
  password: z.string().min(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' }),
  confirmPassword: z.string(),
  voterCardNumber: z.string().min(5, { message: 'Le numéro de carte d\'électeur est requis' }),
  voterCardImage: z.any()
    .optional()
    .nullable()
    .refine(
      (file) => !file || (file instanceof File && file.size <= MAX_FILE_SIZE), 
      { message: 'La taille maximale du fichier est de 2MB' }
    )
    .refine(
      (file) => !file || (file instanceof File && ACCEPTED_IMAGE_TYPES.includes(file.type)), 
      { message: 'Seuls les formats .jpg, .jpeg, .png et .webp sont acceptés' }
    ),
  selfieImage: z.any()
    .optional()
    .nullable()
    .refine(
      (file) => !file || (file instanceof File && file.size <= MAX_FILE_SIZE), 
      { message: 'La taille maximale du fichier est de 2MB' }
    )
    .refine(
      (file) => !file || (file instanceof File && ACCEPTED_IMAGE_TYPES.includes(file.type)), 
      { message: 'Seuls les formats .jpg, .jpeg, .png et .webp sont acceptés' }
    ),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
});

export default function SignUpForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  const [voterCardPreview, setVoterCardPreview] = useState<string | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);
  
  const voterCardInputRef = useRef<HTMLInputElement>(null);
  const selfieInputRef = useRef<HTMLInputElement>(null);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      voterCardNumber: '',
      voterCardImage: null,
      selfieImage: null,
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setPreview: (preview: string | null) => void, fieldName: 'voterCardImage' | 'selfieImage') => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Vérifier la taille du fichier
    if (file.size > MAX_FILE_SIZE) {
      setError(`Le fichier ${file.name} est trop volumineux. Taille maximale: 2Mo`);
      e.target.value = ''; // Réinitialiser le champ
      return;
    }
    
    // Vérifier le type du fichier
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setError(`Le fichier ${file.name} doit être un JPG, PNG ou WEBP`);
      e.target.value = ''; // Réinitialiser le champ
      return;
    }
    
    // Mettre à jour le formulaire avec le fichier
    form.setValue(fieldName, file, { shouldValidate: true });
    
    // Créer un aperçu
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadClick = (inputRef: React.RefObject<HTMLInputElement>) => {
    // Réinitialiser l'erreur avant de cliquer
    setError(null);
    inputRef.current?.click();
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      // Créer un FormData pour envoyer les fichiers
      const formData = new FormData();
      formData.append('name', values.name);
      formData.append('email', values.email);
      formData.append('password', values.password);
      formData.append('voterCardNumber', values.voterCardNumber);
      
      if (values.voterCardImage instanceof File) {
        formData.append('voterCardImage', values.voterCardImage);
      }
      
      if (values.selfieImage instanceof File) {
        formData.append('selfieImage', values.selfieImage);
      }
      
      console.log('Envoi du formulaire avec les données:', { 
        name: values.name, 
        email: values.email,
        voterCardNumber: values.voterCardNumber,
        hasVoterCardImage: !!values.voterCardImage,
        hasSelfieImage: !!values.selfieImage
      });
      
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setError(data.message || 'Une erreur est survenue lors de l\'inscription');
      } else {
        setSuccess('Inscription réussie. Vous pouvez maintenant vous connecter.');
        form.reset();
        setVoterCardPreview(null);
        setSelfiePreview(null);
      }
    } catch (error) {
      console.error('Erreur d\'inscription:', error);
      setError('Une erreur est survenue lors de l\'inscription');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="max-h-[80vh] overflow-y-auto px-1">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-md mb-4">
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-600 p-3 rounded-md mb-4">
          {success}
        </div>
      )}
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          {/* Section d'informations personnelles - 2 colonnes */}
          <div className="mb-6">
            <h3 className="text-lg font-medium mb-3 text-gray-700">Informations personnelles</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom complet</FormLabel>
                    <FormControl>
                      <Input placeholder="Votre nom complet" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="votremail@exemple.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mot de passe</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="******" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirmer</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="******" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="voterCardNumber"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Numéro de carte d'électeur</FormLabel>
                    <FormControl>
                      <Input placeholder="Votre numéro de carte" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
          
          {/* Section documents - 2 colonnes */}
          <div className="mb-6">
            <h3 className="text-lg font-medium mb-3 text-gray-700">Documents requis</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="voterCardImage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Photo de la carte d'électeur</FormLabel>
                    <div 
                      className="border-2 border-dashed border-gray-300 rounded-lg p-3 text-center cursor-pointer hover:bg-gray-50 transition-colors h-32"
                      onClick={() => handleUploadClick(voterCardInputRef)}
                    >
                      {voterCardPreview ? (
                        <div className="relative w-full h-full">
                          <Image 
                            src={voterCardPreview} 
                            alt="Aperçu de la carte d'électeur" 
                            fill
                            className="object-contain"
                          />
                          <Button 
                            type="button"
                            variant="outline" 
                            size="sm" 
                            className="absolute bottom-1 right-1 h-7 text-xs"
                            onClick={(e) => {
                              e.stopPropagation();
                              setVoterCardPreview(null);
                              form.setValue('voterCardImage', null);
                            }}
                          >
                            Supprimer
                          </Button>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full">
                          <Upload className="h-6 w-6 text-gray-400 mb-1" />
                          <p className="text-xs text-gray-500">Télécharger votre carte d'électeur</p>
                          <p className="text-[10px] text-gray-400 mt-1">JPG, PNG ou WEBP (max 2MB)</p>
                        </div>
                      )}
                    </div>
                    <input
                      type="file"
                      className="hidden"
                      accept=".jpg,.jpeg,.png,.webp"
                      ref={voterCardInputRef}
                      onChange={(e) => handleFileChange(e, setVoterCardPreview, 'voterCardImage')}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="selfieImage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Photo d'identité</FormLabel>
                    <div 
                      className="border-2 border-dashed border-gray-300 rounded-lg p-3 text-center cursor-pointer hover:bg-gray-50 transition-colors h-32"
                      onClick={() => handleUploadClick(selfieInputRef)}
                    >
                      {selfiePreview ? (
                        <div className="relative w-full h-full">
                          <Image 
                            src={selfiePreview} 
                            alt="Aperçu de la photo d'identité" 
                            fill
                            className="object-contain"
                          />
                          <Button 
                            type="button"
                            variant="outline" 
                            size="sm" 
                            className="absolute bottom-1 right-1 h-7 text-xs"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelfiePreview(null);
                              form.setValue('selfieImage', null);
                            }}
                          >
                            Supprimer
                          </Button>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full">
                          <Camera className="h-6 w-6 text-gray-400 mb-1" />
                          <p className="text-xs text-gray-500">Télécharger votre photo d'identité</p>
                          <p className="text-[10px] text-gray-400 mt-1">JPG, PNG ou WEBP (max 2MB)</p>
                        </div>
                      )}
                    </div>
                    <input
                      type="file"
                      className="hidden"
                      accept=".jpg,.jpeg,.png,.webp"
                      ref={selfieInputRef}
                      onChange={(e) => handleFileChange(e, setSelfiePreview, 'selfieImage')}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
          
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Inscription en cours...' : 'S\'inscrire'}
          </Button>
        </form>
      </Form>
    </div>
  );
} 