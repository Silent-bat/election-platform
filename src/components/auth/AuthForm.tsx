'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, FormProvider } from 'react-hook-form';
import axios from 'axios';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { ChevronDown } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

// Helper for file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

const registerSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters' }),
  email: z.string().email({ message: 'Please enter a valid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
  voterCardNumber: z.string().min(5, { message: 'Voter card number is required' }),
  voterCardImage: z.string().optional(),
  identityImage: z.string().optional(),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

interface AuthFormProps {
  variant?: 'default' | 'compact';
  onSuccess?: () => void;
}

const AuthForm = ({ variant = 'default', onSuccess }: AuthFormProps) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [voterCardPreview, setVoterCardPreview] = useState<string | null>(null);
  const [identityPreview, setIdentityPreview] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      voterCardNumber: '',
      voterCardImage: '',
      identityImage: '',
    },
  });

  const handleVoterCardUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      setError("Image size should be less than 5MB");
      return;
    }

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setError("Only .jpg, .jpeg, .png and .webp formats are supported");
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      registerForm.setValue('voterCardImage', base64);
      setVoterCardPreview(base64);
      setError('');
    } catch (err) {
      console.error('Error converting file:', err);
      setError('Failed to process image');
    }
  }, [registerForm]);

  const handleIdentityUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      setError("Image size should be less than 5MB");
      return;
    }

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setError("Only .jpg, .jpeg, .png and .webp formats are supported");
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      registerForm.setValue('identityImage', base64);
      setIdentityPreview(base64);
      setError('');
    } catch (err) {
      console.error('Error converting file:', err);
      setError('Failed to process image');
    }
  }, [registerForm]);

  const onRegisterSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true);
    setError('');
    
    try {
      const response = await axios.post('/api/register', data);
      if (response.status === 201) {
        // Auto-login after successful registration
        const signInResult = await signIn('credentials', {
          email: data.email,
          password: data.password,
          redirect: false,
        });
        
        if (!signInResult?.error) {
          // Si l'inscription et la connexion réussissent et qu'il y a une fonction de callback
          if (onSuccess) {
            onSuccess();
          } else {
            router.push('/');
            router.refresh();
          }
        }
      }
    } catch (error: any) {
      if (error.response?.data?.error) {
        setError(error.response.data.error);
      } else {
        setError('Une erreur est survenue pendant l\'inscription');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const renderFormContent = () => (
    <>
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-md mb-4">
          {error}
        </div>
      )}

      <FormProvider {...registerForm}>
        <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
          <FormField
            control={registerForm.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-white">Nom complet</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Votre nom complet" disabled={isLoading} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={registerForm.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-white">Email</FormLabel>
                <FormControl>
                  <Input {...field} type="email" placeholder="Votre email" disabled={isLoading} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={registerForm.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-white">Mot de passe</FormLabel>
                <FormControl>
                  <Input {...field} type="password" placeholder="Votre mot de passe" disabled={isLoading} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={registerForm.control}
            name="voterCardNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-white">Numéro de carte d'électeur</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Votre numéro de carte d'électeur" disabled={isLoading} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {variant === 'default' ? (
            <>
              {/* Voter Card Image Upload */}
              <div className="space-y-2">
                <FormLabel className="text-white">Image de la carte d'électeur</FormLabel>
                <div className="flex flex-col space-y-2">
                  <Input 
                    type="file" 
                    accept="image/*"
                    onChange={handleVoterCardUpload}
                    disabled={isLoading}
                    className="file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200"
                  />
                  {voterCardPreview && (
                    <div className="relative mt-2 w-full h-40">
                      <Image 
                        src={voterCardPreview} 
                        alt="Voter Card Preview" 
                        fill
                        className="object-contain rounded-md border border-slate-200"
                      />
                    </div>
                  )}
                </div>
              </div>
              
              {/* Identity Image Upload */}
              <div className="space-y-2">
                <FormLabel className="text-white">Photo d'identité</FormLabel>
                <div className="flex flex-col space-y-2">
                  <Input 
                    type="file" 
                    accept="image/*"
                    onChange={handleIdentityUpload}
                    disabled={isLoading}
                    className="file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200"
                  />
                  {identityPreview && (
                    <div className="relative mt-2 w-full h-40">
                      <Image 
                        src={identityPreview} 
                        alt="Identity Photo Preview" 
                        fill
                        className="object-contain rounded-md border border-slate-200"
                      />
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <Collapsible open={isOpen} onOpenChange={setIsOpen} className="space-y-2">
              <CollapsibleTrigger asChild>
                <Button 
                  type="button" 
                  variant="outline" 
                  className="flex w-full justify-between border-white/20 text-white hover:bg-white/10 hover:text-white"
                >
                  <span>Télécharger les documents d'identité</span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "transform rotate-180" : ""}`} />
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-4">
                {/* Voter Card Image Upload */}
                <div className="space-y-2">
                  <FormLabel className="text-white">Image de la carte d'électeur</FormLabel>
                  <div className="flex flex-col space-y-2">
                    <Input 
                      type="file" 
                      accept="image/*"
                      onChange={handleVoterCardUpload}
                      disabled={isLoading}
                      className="file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200"
                    />
                    {voterCardPreview && (
                      <div className="relative mt-2 w-full h-40">
                        <Image 
                          src={voterCardPreview} 
                          alt="Voter Card Preview" 
                          fill
                          className="object-contain rounded-md border border-slate-200"
                        />
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Identity Image Upload */}
                <div className="space-y-2">
                  <FormLabel className="text-white">Photo d'identité</FormLabel>
                  <div className="flex flex-col space-y-2">
                    <Input 
                      type="file" 
                      accept="image/*"
                      onChange={handleIdentityUpload}
                      disabled={isLoading}
                      className="file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200"
                    />
                    {identityPreview && (
                      <div className="relative mt-2 w-full h-40">
                        <Image 
                          src={identityPreview} 
                          alt="Identity Photo Preview" 
                          fill
                          className="object-contain rounded-md border border-slate-200"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>
          )}
          
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Inscription en cours...' : 'S\'inscrire'}
          </Button>
        </form>
      </FormProvider>
    </>
  );

  if (variant === 'compact') {
    return renderFormContent();
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Create an Account</CardTitle>
        <CardDescription>
          Fill in your details to register for online voting
        </CardDescription>
      </CardHeader>
      <CardContent>
        {renderFormContent()}
      </CardContent>
    </Card>
  );
};

export default AuthForm; 