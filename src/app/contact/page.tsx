'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Mail, Phone, MapPin, Clock, Send, 
  CheckCircle2, AlertCircle 
} from 'lucide-react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'success' | 'error' | null>(null);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);
    
    // Simuler un appel API
    setTimeout(() => {
      // Pour démonstration uniquement, ici on simulerait un appel à l'API
      setIsSubmitting(false);
      setSubmitStatus('success');
      // Réinitialiser le formulaire après un succès
      if (true) { // Supposons que l'envoi est réussi
        setFormData({
          name: '',
          email: '',
          subject: '',
          message: ''
        });
      }
    }, 1500);
  };
  
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        {/* Hero section */}
        <section className="py-16 md:py-20 bg-gradient-to-b from-white to-blue-50">
          <div className="container">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-3xl md:text-4xl font-bold text-blue-900 mb-6">
                Contactez-nous
              </h1>
              <p className="text-lg text-gray-600 mb-4">
                Notre équipe est à votre disposition pour répondre à toutes vos questions
              </p>
            </div>
          </div>
        </section>

        {/* Contact section */}
        <section className="py-16 bg-white">
          <div className="container">
            <div className="grid md:grid-cols-2 gap-10">
              {/* Contact form */}
              <div className="bg-white p-8 rounded-lg shadow-md border border-gray-100">
                <h2 className="text-2xl font-bold text-blue-900 mb-6">Envoyez-nous un message</h2>
                
                {submitStatus === 'success' && (
                  <div className="bg-green-50 text-green-700 p-4 rounded-md mb-6 flex items-center">
                    <CheckCircle2 className="h-5 w-5 mr-2 flex-shrink-0" />
                    <p>Votre message a été envoyé avec succès. Nous vous répondrons dans les plus brefs délais.</p>
                  </div>
                )}
                
                {submitStatus === 'error' && (
                  <div className="bg-red-50 text-red-700 p-4 rounded-md mb-6 flex items-center">
                    <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0" />
                    <p>Une erreur s'est produite lors de l'envoi du message. Veuillez réessayer.</p>
                  </div>
                )}
                
                <form onSubmit={handleSubmit}>
                  <div className="grid gap-6">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                        Nom complet
                      </label>
                      <Input
                        id="name"
                        name="name"
                        type="text"
                        required
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Votre nom"
                        className="w-full"
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="votre.email@exemple.com"
                        className="w-full"
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                        Sujet
                      </label>
                      <Input
                        id="subject"
                        name="subject"
                        type="text"
                        required
                        value={formData.subject}
                        onChange={handleInputChange}
                        placeholder="Sujet de votre message"
                        className="w-full"
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                        Message
                      </label>
                      <Textarea
                        id="message"
                        name="message"
                        required
                        value={formData.message}
                        onChange={handleInputChange}
                        placeholder="Votre message ici..."
                        rows={5}
                        className="w-full"
                      />
                    </div>
                    
                    <Button 
                      type="submit" 
                      className="bg-blue-600 hover:bg-blue-700 w-full"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="mr-2">Envoi en cours...</span>
                          <span className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full"></span>
                        </>
                      ) : (
                        <>
                          Envoyer le message <Send className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </div>
              
              {/* Contact info */}
              <div>
                <h2 className="text-2xl font-bold text-blue-900 mb-6">Informations de contact</h2>
                
                <div className="space-y-6">
                  <div className="flex items-start">
                    <div className="bg-blue-100 p-3 rounded-full mr-4">
                      <Mail className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Email</h3>
                      <p className="text-gray-600">contact@election.com</p>
                      <p className="text-gray-600">support@election.com</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="bg-blue-100 p-3 rounded-full mr-4">
                      <Phone className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Téléphone</h3>
                      <p className="text-gray-600">+33 01 23 45 67 89</p>
                      <p className="text-gray-600">+33 01 23 45 67 90</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="bg-blue-100 p-3 rounded-full mr-4">
                      <MapPin className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Adresse</h3>
                      <p className="text-gray-600">123 Avenue de la République</p>
                      <p className="text-gray-600">75001 Paris, France</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="bg-blue-100 p-3 rounded-full mr-4">
                      <Clock className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Heures d'ouverture</h3>
                      <p className="text-gray-600">Lundi - Vendredi: 9h00 - 18h00</p>
                      <p className="text-gray-600">Samedi - Dimanche: Fermé</p>
                    </div>
                  </div>
                </div>
                
                {/* Map placeholder */}
                <div className="mt-8 w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
                  <p className="text-gray-500">Carte interactive</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ teaser */}
        <section className="py-16 bg-blue-50">
          <div className="container text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-blue-900 mb-6">
              Vous avez d'autres questions ?
            </h2>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              Consultez notre page FAQ pour trouver rapidement des réponses aux questions les plus fréquemment posées.
            </p>
            <Button asChild className="bg-blue-600 hover:bg-blue-700">
              <a href="/faq">Consulter la FAQ</a>
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
} 