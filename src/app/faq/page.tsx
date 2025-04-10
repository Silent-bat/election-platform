'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { 
  ChevronDown, 
  ChevronUp, 
  Search, 
  Shield, 
  Vote, 
  User, 
  Mail 
} from 'lucide-react';
import { Input } from '@/components/ui/input';

// Type pour les questions fréquentes
type FAQItem = {
  question: string;
  answer: string;
};

// Type pour les catégories de FAQ
type FAQCategory = {
  id: string;
  title: string;
  icon: React.ReactNode;
  faqs: FAQItem[];
};

export default function FAQPage() {
  // État pour la recherche
  const [searchQuery, setSearchQuery] = useState('');
  
  // État pour suivre quelle FAQ est ouverte
  const [openFAQs, setOpenFAQs] = useState<Record<string, boolean>>({});
  
  // État pour la catégorie active
  const [activeCategory, setActiveCategory] = useState<string>('all');
  
  // Données des FAQs par catégorie
  const faqCategories: FAQCategory[] = [
    {
      id: 'general',
      title: 'Informations générales',
      icon: <Vote className="h-5 w-5" />,
      faqs: [
        {
          question: "Qu'est-ce que la plateforme Election ?",
          answer: "Election est une plateforme de vote en ligne sécurisée qui permet aux organisations et institutions de conduire des élections numériques. Notre solution combine facilité d'utilisation et sécurité avancée pour garantir l'intégrité et la confidentialité du processus électoral."
        },
        {
          question: "Quels types d'élections peut-on organiser sur la plateforme ?",
          answer: "Notre plateforme s'adapte à tous types d'élections : élections nationales, municipales, élections de conseils d'administration, votes d'associations, élections syndicales, référendums internes d'entreprise, etc. Le système est entièrement personnalisable selon vos besoins."
        },
        {
          question: "La plateforme est-elle accessible à tous ?",
          answer: "Oui, notre plateforme est conçue pour être accessible à tous, y compris aux personnes en situation de handicap. L'interface est compatible avec les lecteurs d'écran et respecte les normes d'accessibilité WCAG 2.1."
        }
      ]
    },
    {
      id: 'security',
      title: 'Sécurité et confidentialité',
      icon: <Shield className="h-5 w-5" />,
      faqs: [
        {
          question: "Comment la sécurité des votes est-elle assurée ?",
          answer: "Nous utilisons un chiffrement de bout en bout, une authentification multi-facteurs et des protocoles de sécurité avancés. Chaque vote est anonymisé et crypté dès son émission. Notre infrastructure est régulièrement auditée par des experts en cybersécurité indépendants."
        },
        {
          question: "Comment garantissez-vous l'anonymat des votants ?",
          answer: "Notre système dissocie l'identité du votant de son bulletin de vote dès l'émission du vote. Même les administrateurs de la plateforme ne peuvent pas faire le lien entre un utilisateur et son vote spécifique."
        },
        {
          question: "Est-il possible de vérifier que mon vote a bien été comptabilisé ?",
          answer: "Oui, après avoir voté, vous recevez un reçu digital crypté qui vous permet de vérifier que votre vote a bien été enregistré dans le système, sans toutefois révéler pour qui vous avez voté. Ce mécanisme assure la transparence tout en préservant la confidentialité."
        },
        {
          question: "Quelles mesures sont prises contre les tentatives de fraude ?",
          answer: "Nous employons plusieurs niveaux de protection : vérification d'identité stricte, détection des comportements suspects, protection contre les attaques DDoS, et surveillance continue du système. De plus, des audits réguliers sont menés pour identifier et corriger toute vulnérabilité potentielle."
        }
      ]
    },
    {
      id: 'account',
      title: 'Compte et inscription',
      icon: <User className="h-5 w-5" />,
      faqs: [
        {
          question: "Comment créer un compte sur la plateforme ?",
          answer: "Pour créer un compte, cliquez sur 'S'inscrire' sur la page d'accueil. Vous devrez fournir votre adresse email, créer un mot de passe sécurisé et vérifier votre identité en fournissant les informations requises, notamment votre carte d'électeur."
        },
        {
          question: "Quels documents sont nécessaires pour l'inscription ?",
          answer: "En général, vous aurez besoin d'une pièce d'identité valide (carte d'identité, passeport) et de votre carte d'électeur ou tout autre document requis selon le type d'élection. Les documents spécifiques peuvent varier en fonction des exigences de l'organisateur de l'élection."
        },
        {
          question: "J'ai oublié mon mot de passe, comment le récupérer ?",
          answer: "Sur la page de connexion, cliquez sur 'Mot de passe oublié'. Vous recevrez un email avec un lien sécurisé vous permettant de réinitialiser votre mot de passe. Pour des raisons de sécurité, ce lien expire après 30 minutes."
        }
      ]
    },
    {
      id: 'voting',
      title: 'Processus de vote',
      icon: <Vote className="h-5 w-5" />,
      faqs: [
        {
          question: "Comment voter sur la plateforme ?",
          answer: "Une fois connecté, vous verrez les élections auxquelles vous êtes éligible à participer. Sélectionnez l'élection, consultez les informations sur les candidats, puis faites votre choix. Vous devrez confirmer votre vote avant qu'il ne soit définitivement enregistré."
        },
        {
          question: "Puis-je changer mon vote après l'avoir soumis ?",
          answer: "Non, pour garantir l'intégrité du processus électoral, les votes sont définitifs une fois soumis. Assurez-vous donc de vérifier attentivement votre choix avant de le confirmer."
        },
        {
          question: "Comment être sûr que je suis éligible pour voter à une élection spécifique ?",
          answer: "La plateforme affiche automatiquement les élections auxquelles vous êtes éligible à participer, sur la base des critères définis par l'organisateur (lieu de résidence, appartenance à une organisation, etc.). Si vous pensez qu'une élection manque dans votre liste, contactez le support."
        }
      ]
    }
  ];
  
  // Fonction pour basculer l'état d'ouverture d'une FAQ
  const toggleFAQ = (categoryId: string, faqIndex: number) => {
    const key = `${categoryId}-${faqIndex}`;
    setOpenFAQs(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };
  
  // Filtrage des FAQs en fonction de la recherche et de la catégorie
  const filteredFAQs = faqCategories
    .map(category => {
      // Filtrer les FAQs de la catégorie selon le terme de recherche
      const filteredItems = category.faqs.filter(faq => 
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
      );
      
      return {
        ...category,
        faqs: filteredItems
      };
    })
    // Si une catégorie spécifique est sélectionnée, ne garder que cette catégorie
    .filter(category => activeCategory === 'all' || category.id === activeCategory)
    // Ne garder que les catégories qui ont des FAQs correspondant à la recherche
    .filter(category => category.faqs.length > 0);
  
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        {/* Hero section */}
        <section className="py-16 md:py-20 bg-gradient-to-b from-white to-blue-50">
          <div className="container">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-3xl md:text-4xl font-bold text-blue-900 mb-6">
                Questions fréquentes
              </h1>
              <p className="text-lg text-gray-600 mb-8">
                Trouvez rapidement des réponses à vos questions sur notre plateforme de vote en ligne
              </p>
              
              {/* Barre de recherche */}
              <div className="relative max-w-xl mx-auto">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  type="text"
                  placeholder="Rechercher une question..."
                  className="pl-10 py-6 text-lg"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>
        </section>

        {/* FAQ section */}
        <section className="py-16 bg-white">
          <div className="container">
            {/* Filtres par catégorie */}
            <div className="flex flex-wrap gap-3 mb-10 justify-center">
              <Button
                variant={activeCategory === 'all' ? 'default' : 'outline'}
                onClick={() => setActiveCategory('all')}
                className={activeCategory === 'all' ? 'bg-blue-600' : ''}
              >
                Toutes les questions
              </Button>
              {faqCategories.map(category => (
                <Button
                  key={category.id}
                  variant={activeCategory === category.id ? 'default' : 'outline'}
                  onClick={() => setActiveCategory(category.id)}
                  className={`flex items-center gap-2 ${activeCategory === category.id ? 'bg-blue-600' : ''}`}
                >
                  {category.icon}
                  {category.title}
                </Button>
              ))}
            </div>
            
            {filteredFAQs.length > 0 ? (
              <div className="space-y-12">
                {filteredFAQs.map(category => (
                  <div key={category.id}>
                    <h2 className="text-2xl font-bold text-blue-900 mb-6 flex items-center gap-2">
                      {category.icon}
                      {category.title}
                    </h2>
                    
                    <div className="space-y-4">
                      {category.faqs.map((faq, faqIndex) => {
                        const key = `${category.id}-${faqIndex}`;
                        const isOpen = openFAQs[key] || false;
                        
                        return (
                          <div 
                            key={faqIndex} 
                            className="border border-gray-200 rounded-lg overflow-hidden"
                          >
                            <button
                              className={`w-full text-left p-5 flex justify-between items-center hover:bg-gray-50 ${isOpen ? 'bg-blue-50' : ''}`}
                              onClick={() => toggleFAQ(category.id, faqIndex)}
                            >
                              <h3 className={`font-semibold pr-8 ${isOpen ? 'text-blue-700' : 'text-gray-900'}`}>
                                {faq.question}
                              </h3>
                              {isOpen ? 
                                <ChevronUp className="h-5 w-5 text-blue-600 flex-shrink-0" /> : 
                                <ChevronDown className="h-5 w-5 text-gray-500 flex-shrink-0" />
                              }
                            </button>
                            
                            {isOpen && (
                              <div className="p-5 pt-0 border-t border-gray-100">
                                <p className="text-gray-600">{faq.answer}</p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600 mb-4">Aucune question ne correspond à votre recherche.</p>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                  }}
                >
                  Réinitialiser la recherche
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* Contact CTA */}
        <section className="py-16 bg-blue-50">
          <div className="container text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-blue-900 mb-6">
              Vous n'avez pas trouvé votre réponse ?
            </h2>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              Notre équipe de support est à votre disposition pour répondre à toutes vos questions et vous accompagner dans l'utilisation de notre plateforme.
            </p>
            <Link href="/contact">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                <Mail className="mr-2 h-4 w-4" />
                Contactez-nous
              </Button>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
} 