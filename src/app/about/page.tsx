import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle, ShieldCheck } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        {/* Hero section */}
        <section className="py-16 md:py-20 bg-gradient-to-b from-white to-blue-50">
          <div className="container">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-3xl md:text-4xl font-bold text-blue-900 mb-6">
                À propos de notre plateforme de vote en ligne
              </h1>
              <p className="text-lg text-gray-600 mb-8">
                Découvrez comment notre plateforme sécurisée transforme le processus électoral pour le rendre accessible à tous.
              </p>
            </div>
          </div>
        </section>

        {/* Mission section */}
        <section className="py-16 bg-white">
          <div className="container">
            <div className="grid md:grid-cols-2 gap-10 items-center">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-blue-900 mb-6">Notre mission</h2>
                <p className="text-gray-600 mb-4">
                  Notre mission est de moderniser le processus électoral et de le rendre accessible au plus grand nombre, tout en garantissant la sécurité et l'intégrité des votes.
                </p>
                <p className="text-gray-600 mb-4">
                  Nous croyons que la participation démocratique devrait être simple, sécurisée et accessible à tous les citoyens, où qu'ils se trouvent.
                </p>
                <p className="text-gray-600">
                  Grâce à notre technologie de pointe, nous supprimons les barrières traditionnelles au vote tout en maintenant les normes les plus élevées en matière de sécurité et de confidentialité.
                </p>
              </div>
              <div className="bg-blue-50 p-8 rounded-lg">
                <h3 className="text-xl font-semibold text-blue-900 mb-4">Nos valeurs</h3>
                <ul className="space-y-4">
                  <li className="flex items-start">
                    <CheckCircle className="h-6 w-6 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-blue-900">Accessibilité</p>
                      <p className="text-gray-600">Rendre le vote possible pour tous, y compris les personnes à mobilité réduite ou éloignées géographiquement.</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-6 w-6 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-blue-900">Sécurité</p>
                      <p className="text-gray-600">Utilisation des technologies de cryptographie avancées pour garantir l'intégrité et la confidentialité des votes.</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-6 w-6 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-blue-900">Transparence</p>
                      <p className="text-gray-600">Processus clairs et vérifiables à chaque étape, pour maintenir la confiance dans le système électoral.</p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Team section */}
        <section className="py-16 bg-blue-50">
          <div className="container">
            <h2 className="text-2xl md:text-3xl font-bold text-blue-900 text-center mb-12">
              Notre équipe
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  name: "Marie Dubois",
                  role: "Fondatrice & CEO",
                  bio: "Experte en technologie électorale avec plus de 15 ans d'expérience dans la sécurité informatique.",
                },
                {
                  name: "Thomas Lefèvre",
                  role: "CTO",
                  bio: "Spécialiste en cryptographie et blockchain, passionné par la protection des données et la confidentialité.",
                },
                {
                  name: "Sophie Martin",
                  role: "Responsable des opérations",
                  bio: "Ancienne organisatrice d'élections, experte en processus électoraux et réglementations.",
                },
              ].map((member, index) => (
                <div key={index} className="bg-white p-6 rounded-lg shadow-sm">
                  <div className="w-20 h-20 bg-blue-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-xl font-bold text-blue-600">{member.name.charAt(0)}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-blue-900 text-center mb-2">{member.name}</h3>
                  <p className="text-blue-600 text-center mb-4">{member.role}</p>
                  <p className="text-gray-600 text-center">{member.bio}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA section */}
        <section className="py-16 bg-white">
          <div className="container max-w-3xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-blue-900 mb-6">
              Prêt à rejoindre notre plateforme ?
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Inscrivez-vous dès aujourd'hui et participez aux prochaines élections en toute sécurité, depuis n'importe où.
            </p>
            <Link href="/register">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                Créer un compte <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
} 