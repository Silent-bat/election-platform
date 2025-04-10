import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { 
  ArrowRight, ShieldCheck, Vote, Users, BarChart3, 
  Server, Award, LockKeyhole, Globe, FileText, Mail 
} from 'lucide-react';

export default function ServicePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        {/* Hero section */}
        <section className="py-16 md:py-20 bg-gradient-to-b from-white to-blue-50">
          <div className="container">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-3xl md:text-4xl font-bold text-blue-900 mb-6">
                Nos services de vote en ligne
              </h1>
              <p className="text-lg text-gray-600 mb-8">
                Des solutions complètes et sécurisées pour tous vos besoins électoraux
              </p>
            </div>
          </div>
        </section>

        {/* Main services */}
        <section className="py-16 bg-white">
          <div className="container">
            <h2 className="text-2xl md:text-3xl font-bold text-blue-900 text-center mb-12">
              Services principaux
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: <Vote className="h-8 w-8 text-blue-600" />,
                  title: "Élections nationales",
                  description: "Plateforme sécurisée pour les élections à grande échelle avec authentification avancée des électeurs et protection contre la fraude."
                },
                {
                  icon: <Users className="h-8 w-8 text-blue-600" />,
                  title: "Élections locales",
                  description: "Solutions personnalisées pour les municipalités, avec interface facile à utiliser et assistance technique complète."
                },
                {
                  icon: <Award className="h-8 w-8 text-blue-600" />,
                  title: "Élections associatives",
                  description: "Système adapté aux organisations, syndicats et associations pour simplifier la gestion des votes internes."
                },
              ].map((service, index) => (
                <div key={index} className="bg-white p-8 rounded-lg shadow-md border border-gray-100">
                  <div className="mb-4">{service.icon}</div>
                  <h3 className="text-xl font-semibold text-blue-900 mb-3">{service.title}</h3>
                  <p className="text-gray-600 mb-4">{service.description}</p>
                  <Link href="/contact">
                    <Button variant="outline" className="text-blue-600 mt-2">
                      En savoir plus <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features grid */}
        <section className="py-16 bg-blue-50">
          <div className="container">
            <h2 className="text-2xl md:text-3xl font-bold text-blue-900 text-center mb-12">
              Fonctionnalités avancées
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  icon: <LockKeyhole className="h-6 w-6 text-blue-600" />,
                  title: "Authentification multi-facteurs",
                  description: "Sécurité renforcée avec vérification par carte d'électeur et code unique."
                },
                {
                  icon: <ShieldCheck className="h-6 w-6 text-blue-600" />,
                  title: "Cryptage de bout en bout",
                  description: "Protection totale des données à chaque étape du processus de vote."
                },
                {
                  icon: <Server className="h-6 w-6 text-blue-600" />,
                  title: "Stockage sécurisé",
                  description: "Infrastructure redondante et hautement sécurisée pour les données électorales."
                },
                {
                  icon: <BarChart3 className="h-6 w-6 text-blue-600" />,
                  title: "Analyses et statistiques",
                  description: "Tableau de bord en temps réel avec statistiques détaillées et visualisations."
                },
                {
                  icon: <FileText className="h-6 w-6 text-blue-600" />,
                  title: "Rapports personnalisés",
                  description: "Exportation de résultats détaillés dans plusieurs formats (PDF, CSV, Excel)."
                },
                {
                  icon: <Globe className="h-6 w-6 text-blue-600" />,
                  title: "Accessibilité universelle",
                  description: "Interface multilingue et conforme aux normes d'accessibilité WCAG 2.1."
                },
              ].map((feature, index) => (
                <div key={index} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-start">
                  <div className="mr-4 mt-1 bg-blue-100 p-2 rounded-full">
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-blue-900 mb-1">{feature.title}</h3>
                    <p className="text-gray-600 text-sm">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-16 bg-white">
          <div className="container">
            <h2 className="text-2xl md:text-3xl font-bold text-blue-900 text-center mb-12">
              Ce que nos clients disent
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  quote: "La solution la plus fiable que nous ayons utilisée pour nos élections municipales. Le support technique a été exceptionnel.",
                  author: "Marie Lambert",
                  role: "Directrice des services électoraux, Ville de Lyon"
                },
                {
                  quote: "Grâce à cette plateforme, notre taux de participation a augmenté de 45%. Le processus était simple et sécurisé.",
                  author: "Jean Dupont",
                  role: "President, Property Owners Association"
                },
                {
                  quote: "Une interface intuitive et des mesures de sécurité qui ont rassuré tous nos membres lors du vote pour le nouveau conseil.",
                  author: "Sophie Dubois",
                  role: "Secrétaire Générale, Syndicat National"
                }
              ].map((testimonial, index) => (
                <div key={index} className="bg-blue-50 p-6 rounded-lg relative">
                  <div className="text-blue-300 text-6xl absolute top-2 left-2 opacity-20">"</div>
                  <p className="text-gray-700 mb-4 relative z-10">"{testimonial.quote}"</p>
                  <div>
                    <p className="font-semibold text-blue-900">{testimonial.author}</p>
                    <p className="text-sm text-gray-600">{testimonial.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA section */}
        <section className="py-16 bg-blue-600 text-white">
          <div className="container max-w-3xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-6">
              Besoin d'une solution sur mesure ?
            </h2>
            <p className="text-lg text-blue-100 mb-8">
              Contactez-nous pour discuter de vos besoins spécifiques et obtenir une démonstration personnalisée.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/contact">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50">
                  Nous contacter <Mail className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/register">
                <Button size="lg" variant="outline" className="text-white border-white hover:bg-blue-700">
                  Essayer gratuitement
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
} 