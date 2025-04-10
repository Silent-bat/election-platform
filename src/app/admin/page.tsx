'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { format } from 'date-fns';
import { 
  PlusCircle, Users, Vote, Calendar, RefreshCw, 
  ChevronUp, ArrowUpRight, BarChart3, PieChart,
  User, CheckSquare, FileText, Settings, Bell, UserPlus, UsersRound, Award, Percent, Timer
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Legend, BarChart, Bar } from 'recharts';

type DashboardStats = {
  totalUsers: number;
  totalElections: number;
  activeElections: number;
  totalVotes: number;
  participationRate: number;
  recentUsers: number;
};

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalElections: 0,
    activeElections: 0,
    totalVotes: 0,
    participationRate: 0,
    recentUsers: 0,
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Données d'exemple pour les graphiques
  const voteDistribution = [
    { name: 'Jean Dupont', votes: 350 },
    { name: 'Marie Martin', votes: 300 },
    { name: 'Paul Petit', votes: 250 },
    { name: 'Sophie Durand', votes: 200 },
    { name: 'Thomas Bernard', votes: 150 },
  ];
  
  const participationData = [
    { name: 'Lundi', participation: 65 },
    { name: 'Mardi', participation: 72 },
    { name: 'Mercredi', participation: 78 },
    { name: 'Jeudi', participation: 85 },
    { name: 'Vendredi', participation: 92 },
    { name: 'Samedi', participation: 94 },
    { name: 'Dimanche', participation: 97 },
  ];
  
  const ageData = [
    { name: '18-24', count: 120 },
    { name: '25-34', count: 280 },
    { name: '35-44', count: 210 },
    { name: '45-54', count: 180 },
    { name: '55-64', count: 160 },
    { name: '65+', count: 140 },
  ];

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // TODO: Remplacer par un appel API réel
        // const response = await axios.get('/api/admin/dashboard');
        // setStats(response.data);
        
        // Données d'exemple en attendant l'API
        setTimeout(() => {
          setStats({
            totalUsers: 1250,
            totalElections: 8,
            activeElections: 3,
            totalVotes: 4728,
            participationRate: 78.5,
            recentUsers: 35,
          });
          setLoading(false);
        }, 1000);
        
      } catch (err) {
        console.error('Erreur lors du chargement des données du tableau de bord', err);
        setError('Impossible de charger les données du tableau de bord');
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg">
        <h3 className="font-semibold mb-2">Erreur</h3>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Tableau de bord administrateur</h1>
        <Link href="/admin/elections/new" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium flex items-center">
          <span className="mr-2">Nouvelle élection</span>
          <Vote className="h-4 w-4" />
        </Link>
      </div>
      
      {/* Statistiques en cartes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Utilisateurs inscrits</CardTitle>
            <UsersRound className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
            <p className="text-xs text-gray-500">
              +{stats.recentUsers} nouveaux cette semaine
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Élections actives</CardTitle>
            <Vote className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeElections}</div>
            <p className="text-xs text-gray-500">
              sur {stats.totalElections} élections au total
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Taux de participation</CardTitle>
            <Percent className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.participationRate}%</div>
            <p className="text-xs text-gray-500">
              {stats.totalVotes.toLocaleString()} votes au total
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graphique de répartition des votes */}
        <Card>
          <CardHeader>
            <CardTitle>Répartition des votes</CardTitle>
            <CardDescription>Distribution des votes par candidat</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={voteDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="votes"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {voteDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        {/* Graphique d'évolution de la participation */}
        <Card>
          <CardHeader>
            <CardTitle>Évolution de la participation</CardTitle>
            <CardDescription>Taux de participation quotidien</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={participationData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="participation"
                  stroke="#8884d8"
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        {/* Graphique de distribution par âge */}
        <Card>
          <CardHeader>
            <CardTitle>Distribution par âge</CardTitle>
            <CardDescription>Répartition des électeurs par tranche d'âge</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={ageData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        {/* Activité récente */}
        <Card>
          <CardHeader>
            <CardTitle>Activité récente</CardTitle>
            <CardDescription>Dernières actions des utilisateurs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="bg-blue-100 p-2 rounded-full mr-3">
                  <UserPlus className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium">Nouvel utilisateur inscrit</p>
                  <p className="text-sm text-gray-500">Marie Dubois s'est inscrite il y a 20 minutes</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="bg-green-100 p-2 rounded-full mr-3">
                  <Vote className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="font-medium">Nouveau vote enregistré</p>
                  <p className="text-sm text-gray-500">Paul Martin a voté pour l'Élection Municipale il y a 35 minutes</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="bg-purple-100 p-2 rounded-full mr-3">
                  <Award className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                  <p className="font-medium">Élection terminée</p>
                  <p className="text-sm text-gray-500">L'élection du Conseil Étudiant est terminée il y a 2 heures</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="bg-orange-100 p-2 rounded-full mr-3">
                  <Timer className="h-4 w-4 text-orange-600" />
                </div>
                <div>
                  <p className="font-medium">Nouvelle élection programmée</p>
                  <p className="text-sm text-gray-500">Élection du Comité d'Entreprise programmée pour le 15 juin</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 