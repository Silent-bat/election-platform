'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import SignUpForm from '@/components/auth/SignUpForm';
import { Button } from '@/components/ui/button';

export default function RegisterPage() {
  const [step, setStep] = useState<'intro' | 'form'>('intro');
  
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <Link href="/" className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour à l'accueil
          </Link>
          
          {step === 'intro' ? (
            <div className="bg-white rounded-xl shadow-sm border p-6 md:p-8">
              <h1 className="text-2xl md:text-3xl font-bold mb-4">Créer un compte</h1>
              
              <div className="prose max-w-none mb-6 text-gray-600">
                <p>
                  Pour vous inscrire sur notre plateforme de vote, nous vous demandons de fournir 
                  certaines informations qui nous permettront de vérifier votre identité et votre 
                  éligibilité au vote.
                </p>
                
                <h2 className="text-xl font-semibold mt-5 mb-3">Vous aurez besoin de :</h2>
                
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span><strong>Votre carte d'électeur</strong> - Préparez votre carte d'électeur officielle. Vous devrez saisir son numéro unique et télécharger une photo.</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span><strong>Une pièce d'identité avec photo</strong> - Vous devrez télécharger un selfie ou une photo d'identité à jour pour la vérification.</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span><strong>Une adresse email valide</strong> - Nous utiliserons cette adresse pour vous contacter et valider votre compte.</span>
                  </li>
                </ul>
                
                <h2 className="text-xl font-semibold mt-5 mb-3">Protection de vos données</h2>
                <p className="text-sm">
                  Toutes les informations que vous fournissez sont sécurisées et utilisées uniquement 
                  pour vérifier votre identité. Vos documents d'identification sont chiffrés et stockés 
                  en toute sécurité conformément à nos politiques de protection des données.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 mt-6">
                <Button size="lg" onClick={() => setStep('form')}>
                  Commencer l'inscription
                </Button>
                <Link href="/login">
                  <Button variant="outline" size="lg">
                    J'ai déjà un compte
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <div className="flex items-center p-4 border-b">
                <button 
                  onClick={() => setStep('intro')}
                  className="p-2 -ml-2 text-gray-500 hover:text-gray-700"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <h1 className="text-xl font-bold ml-2">Créer votre compte</h1>
              </div>
              
              <div className="p-5">
                <SignUpForm />
              </div>
              
              <div className="mt-4 p-4 text-center text-xs text-gray-500 bg-gray-50 border-t">
                <p>En vous inscrivant, vous acceptez nos <Link href="/terms" className="text-blue-600 hover:underline">Conditions d'utilisation</Link> et notre <Link href="/privacy" className="text-blue-600 hover:underline">Politique de confidentialité</Link>.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 