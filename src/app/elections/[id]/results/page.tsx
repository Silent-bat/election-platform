'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import Link from 'next/link';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  ArrowLeft, Award, Calendar, CheckCircle2, Clock, Download, 
  BarChart as BarChartIcon, PieChart as PieChartIcon, Users, Vote
} from 'lucide-react';
import { 
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { Button } from '@/components/ui/button';
import { 
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle 
} from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { Toaster } from '@/components/ui/toaster';

// Couleurs pour les graphiques
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#9467BD', '#D62728', '#2CA02C'];

type Candidate = {
  id: string;
  name: string;
  party?: string;
  image?: string;
  description?: string;
  votes?: number;
  percentage?: number;
};

type Election = {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  candidates: Candidate[];
  totalVotes: number;
  participationRate?: number;
  totalVoters?: number;
  status?: 'upcoming' | 'active' | 'completed';
};

export default function ElectionResultsPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [election, setElection] = useState<Election | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [votesByDay, setVotesByDay] = useState<{ date: string, votes: number }[]>([]);

  useEffect(() => {
    fetchElectionResults();
  }, [params.id]);

  const fetchElectionResults = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/elections/${params.id}/results`);
      
      if (response.status === 200) {
        const electionData = response.data;
        
        // Calculer le pourcentage pour chaque candidat
        const candidatesWithPercentage = electionData.candidates.map((candidate: Candidate) => {
          return {
            ...candidate,
            percentage: electionData.totalVotes > 0 
              ? ((candidate.votes || 0) / electionData.totalVotes) * 100 
              : 0
          };
        });

        // Trier les candidats par nombre de votes (décroissant)
        candidatesWithPercentage.sort((a: Candidate, b: Candidate) => 
          (b.votes || 0) - (a.votes || 0)
        );
        
        setElection({
          ...electionData,
          candidates: candidatesWithPercentage
        });
        
        // Formater les données pour le graphique d'évolution des votes
        if (electionData.votesByDay) {
          const formattedVotesByDay = electionData.votesByDay.map((item: any) => ({
            date: format(new Date(item.date), 'dd MMM', { locale: fr }),
            votes: Number(item.count)
          }));
          setVotesByDay(formattedVotesByDay);
        }
      }
    } catch (err: any) {
      console.error('Erreur lors de la récupération des résultats:', err);
      
      if (err.response?.status === 403) {
        setError("Cette élection n'est pas encore terminée. Les résultats seront disponibles une fois l'élection clôturée.");
      } else if (err.response?.status === 404) {
        setError("Cette élection n'existe pas.");
      } else {
        setError("Une erreur s'est produite lors du chargement des résultats.");
      }
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    if (!election) return;
    
    // Préparer les données CSV
    const headers = "Candidat,Parti,Votes,Pourcentage\n";
    const rows = election.candidates.map(candidate => 
      `"${candidate.name}","${candidate.party || 'Non spécifié'}","${candidate.votes || 0}","${candidate.percentage?.toFixed(2) || 0}%"`
    ).join('\n');
    
    const csvContent = headers + rows;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    // Créer un lien pour télécharger le fichier
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `resultats_${election.title.replace(/\s+/g, '_')}_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "Export réussi",
      description: "Les résultats ont été exportés en format CSV",
      variant: "default"
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto py-16 flex flex-col items-center justify-center">
        <div className="animate-spin h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full mb-4"></div>
        <p className="text-gray-600">Chargement des résultats...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-16">
        <Button 
          variant="ghost" 
          size="sm" 
          className="mb-6"
          onClick={() => router.back()}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour
        </Button>
        
        <Card className="bg-red-50 border-red-200">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center p-6">
              <div className="bg-red-100 p-3 rounded-full mb-4">
                <Clock className="h-6 w-6 text-red-600" />
              </div>
              <h2 className="text-xl font-bold text-red-600 mb-2">Résultats non disponibles</h2>
              <p className="text-red-600">{error}</p>
              <Link href={`/elections/${params.id}`} className="mt-4">
                <Button variant="outline" className="mt-2">
                  Voir les détails de l'élection
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!election) {
    return (
      <div className="container mx-auto py-16">
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center p-6">
              <h2 className="text-xl font-bold mb-2">Élection non trouvée</h2>
              <p className="text-gray-600">L'élection que vous recherchez n'existe pas.</p>
              <Link href="/elections">
                <Button variant="outline" className="mt-4">
                  Voir toutes les élections
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Calcul du gagnant (candidat avec le plus de votes)
  const winner = election.candidates[0];

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="mb-2"
            onClick={() => router.back()}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour
          </Button>
          <h1 className="text-3xl font-bold mb-1">{election.title}</h1>
          <p className="text-gray-600 mb-2">
            Résultats de l'élection terminée le {format(new Date(election.endDate), 'dd MMMM yyyy', { locale: fr })}
          </p>
        </div>
        
        <Button 
          variant="outline" 
          className="mt-4 md:mt-0"
          onClick={exportToCSV}
        >
          <Download className="mr-2 h-4 w-4" />
          Exporter les résultats
        </Button>
      </div>
      
      {/* Cartes informatives */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total des votes</CardTitle>
            <Vote className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{election.totalVotes.toLocaleString()}</div>
            <p className="text-xs text-gray-500">votes exprimés</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Taux de participation</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{election.participationRate?.toFixed(1) || 0}%</div>
            <p className="text-xs text-gray-500">
              {election.totalVoters?.toLocaleString() || 0} électeurs inscrits
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Candidats</CardTitle>
            <Users className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{election.candidates.length}</div>
            <p className="text-xs text-gray-500">participants</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Durée</CardTitle>
            <Calendar className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.ceil((new Date(election.endDate).getTime() - new Date(election.startDate).getTime()) / (1000 * 60 * 60 * 24))}
            </div>
            <p className="text-xs text-gray-500">jours</p>
          </CardContent>
        </Card>
      </div>
      
      {/* Résultat principal - Gagnant */}
      {winner && (
        <Card className="mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Award className="h-5 w-5 text-yellow-500 mr-2" />
              Résultat de l'élection
            </CardTitle>
            <CardDescription>
              Vainqueur avec {winner.votes} votes ({winner.percentage?.toFixed(1)}% des suffrages)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row items-center justify-between bg-white rounded-lg p-6 shadow-sm">
              <div className="flex items-center mb-4 md:mb-0">
                <div className="bg-blue-100 p-4 rounded-full mr-4">
                  {winner.image ? (
                    <img 
                      src={winner.image} 
                      alt={winner.name} 
                      className="h-16 w-16 rounded-full object-cover"
                    />
                  ) : (
                    <Award className="h-16 w-16 text-blue-600" />
                  )}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-blue-900">{winner.name}</h3>
                  <p className="text-gray-600">{winner.party || "Indépendant"}</p>
                </div>
              </div>
              <div className="bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center">
                <div className="mr-3 text-right">
                  <div className="text-3xl font-bold">{winner.votes}</div>
                  <div className="text-sm text-blue-100">votes</div>
                </div>
                <div className="text-3xl font-bold">{winner.percentage?.toFixed(1)}%</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Graphique en camembert */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <PieChartIcon className="h-5 w-5 mr-2 text-blue-600" />
              Répartition des votes
            </CardTitle>
            <CardDescription>
              Distribution des votes par candidat
            </CardDescription>
          </CardHeader>
          <CardContent className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={election.candidates}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="votes"
                  nameKey="name"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                  labelLine={true}
                >
                  {election.candidates.map((candidate, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} votes`, 'Votes']} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        {/* Graphique d'évolution */}
        {votesByDay.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChartIcon className="h-5 w-5 mr-2 text-green-600" />
                Évolution des votes
              </CardTitle>
              <CardDescription>
                Nombre de votes par jour
              </CardDescription>
            </CardHeader>
            <CardContent className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={votesByDay}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value} votes`, 'Votes']} />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="votes" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    activeDot={{ r: 8 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>
      
      {/* Tableau des résultats détaillés */}
      <Card>
        <CardHeader>
          <CardTitle>Résultats détaillés</CardTitle>
          <CardDescription>
            Liste complète des candidats et de leurs résultats
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="px-4 py-3 text-left">Position</th>
                  <th className="px-4 py-3 text-left">Candidat</th>
                  <th className="px-4 py-3 text-left">Parti/Groupe</th>
                  <th className="px-4 py-3 text-right">Votes</th>
                  <th className="px-4 py-3 text-right">Pourcentage</th>
                </tr>
              </thead>
              <tbody>
                {election.candidates.map((candidate, index) => (
                  <tr 
                    key={candidate.id} 
                    className={`border-b border-gray-100 ${index === 0 ? 'bg-blue-50' : ''}`}
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      {index === 0 ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          Vainqueur
                        </span>
                      ) : (
                        <span className={`text-gray-500`}>{index + 1}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {candidate.name}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {candidate.party || "Indépendant"}
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      {candidate.votes?.toLocaleString() || 0}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {candidate.percentage?.toFixed(2) || 0}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      
      <Toaster />
    </div>
  );
} 