"use client";

// Importer toutes les dépendances nécessaires
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { 
  Tabs, TabsContent, TabsList, TabsTrigger 
} from "@/components/ui/tabs";
import { 
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { 
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from "recharts";
import { 
  Edit, Trash2, Plus, ChevronDown, FileDown, 
  LogOut, BarChart3, PieChart as PieChartIcon, 
  FileText, Users, Vote, Award, Percent, UserPlus,
  Calendar, CheckCircle, XCircle, FileCog, UserX,
  Settings, UserCircle, Bell, Lock, Mail, Globe, Moon, Sun
} from "lucide-react";
import LogoutButton from "@/components/ui/LogoutButton";
import { Toaster } from "@/components/ui/toaster";
import { useTheme } from "next-themes";

// Types
type Election = {
  id: string;
  title: string;
  description: string;
  startDate: string | Date;
  endDate: string | Date;
  isActive: boolean;
  candidates: Candidate[];
  _count: {
    votes: number;
  };
  status?: 'upcoming' | 'active' | 'completed';
};

type Candidate = {
  id: string;
  name: string;
  party?: string;
  image?: string;
  description?: string;
  electionId?: string;
  election?: Election;
  _count?: {
    votes: number;
  };
};

type Vote = {
  id: string;
  createdAt: string;
  userId: string;
  electionId: string;
  candidateId: string;
  election: Election;
  candidate: Candidate;
  user?: User;
};

type User = {
  id: string;
  name: string;
  email: string;
  emailVerified: string | null;
  image: string | null;
  voterCardNumber: string;
  role: "ADMIN" | "VOTER";
  createdAt: string;
};

type DashboardStats = {
  totalUsers: number;
  totalElections: number;
  activeElections: number;
  totalVotes: number;
  participationRate: number;
  recentUsers: number;
  userRegistrationsByDay?: Array<{date: string, count: number}>;
  votesByElection?: Array<{electionId: string, electionTitle: string, count: number}>;
};

// Composant Client Dashboard
export default function ClientDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState("elections");
  const [elections, setElections] = useState<Election[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [userVotes, setUserVotes] = useState<Vote[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalElections: 0,
    activeElections: 0,
    totalVotes: 0,
    participationRate: 0,
    recentUsers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [deleteElectionId, setDeleteElectionId] = useState<string | null>(null);
  const [deleteCandidateId, setDeleteCandidateId] = useState<string | null>(null);
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null);
  const [showDeleteElectionDialog, setShowDeleteElectionDialog] = useState(false);
  const [showDeleteCandidateDialog, setShowDeleteCandidateDialog] = useState(false);
  const [showDeleteUserDialog, setShowDeleteUserDialog] = useState(false);
  const [newElection, setNewElection] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    isActive: true
  });
  const [showNewElectionDialog, setShowNewElectionDialog] = useState(false);
  const [newCandidate, setNewCandidate] = useState({
    name: '',
    party: '',
    description: '',
    electionId: ''
  });
  const [showNewCandidateDialog, setShowNewCandidateDialog] = useState(false);
  const [participationData, setParticipationData] = useState<{name: string, participation: number}[]>([]);
  const [voteDistribution, setVoteDistribution] = useState<{name: string, votes: number}[]>([]);
  const [creatingElection, setCreatingElection] = useState(false);
  const [creatingCandidate, setCreatingCandidate] = useState(false);
  const [userSettings, setUserSettings] = useState({
    name: '',
    email: '',
    notificationsEnabled: true,
    darkMode: false,
    language: 'fr',
  });

  // Effet pour rediriger si non authentifié et charger les données
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }

    if (status === "authenticated") {
      fetchDashboardData();
    }
  }, [status, router]);

  useEffect(() => {
    // Initialiser les paramètres utilisateur avec les données de session
    if (session?.user) {
      setUserSettings({
        ...userSettings,
        name: session.user.name || '',
        email: session.user.email || '',
      });
    }
  }, [session]);

  // Fonction pour récupérer toutes les données du dashboard
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchElections(),
        fetchUserVotes(),
        fetchStats(),
        fetchUserSettings()
      ]);
    } catch (error) {
      console.error("Erreur lors du chargement des données:", error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les données du tableau de bord",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour récupérer les paramètres de l'utilisateur
  const fetchUserSettings = async () => {
    try {
      const response = await axios.get('/api/settings');
      
      if (response.status === 200) {
        const data = response.data;
        
        // Mettre à jour l'état avec les paramètres récupérés
        setUserSettings({
          ...userSettings,
          notificationsEnabled: data.notificationsEnabled !== undefined ? data.notificationsEnabled : true,
          darkMode: data.darkMode !== undefined ? data.darkMode : false,
          language: data.language || 'fr'
        });

        // Appliquer le thème sombre si activé
        if (data.darkMode) {
          setTheme('dark');
        } else {
          setTheme('light');
        }
      }
    } catch (error) {
      console.error("Erreur lors de la récupération des paramètres utilisateur:", error);
      // Continuer avec les valeurs par défaut en cas d'erreur
    }
  };

  // Fonction pour récupérer les élections
  const fetchElections = async () => {
    try {
      console.log("Récupération des élections...");
      const response = await axios.get('/api/elections');
      console.log("Élections récupérées:", response.data);
      const electionsData = response.data;
      
      // Trier les élections : futures, actives, puis passées
      const now = new Date();
      
      // Enrichir les élections avec leur statut
      const electionsWithStatus = electionsData.map((election: Election) => {
        const startDate = new Date(election.startDate);
        const endDate = new Date(election.endDate);
        
        let status: 'upcoming' | 'active' | 'completed';
        
        if (now < startDate) {
          status = 'upcoming';
        } else if (now >= startDate && now <= endDate) {
          status = 'active';
        } else {
          status = 'completed';
        }
        
        return {
          ...election,
          status
        };
      });
      
      // Trier par statut prioritaire (actives en premier, puis futures, puis passées)
      const sortedElections = electionsWithStatus.sort((a: Election, b: Election) => {
        const order = { active: 0, upcoming: 1, completed: 2 };
        return order[a.status as keyof typeof order] - order[b.status as keyof typeof order];
      });
      
      setElections(sortedElections);
      
      // Extraire les candidats
      const allCandidates = sortedElections.flatMap(election => 
        (election.candidates || []).map(candidate => ({
          ...candidate,
          election: {
            id: election.id,
            title: election.title
          }
        }))
      );
      
      setCandidates(allCandidates);
      console.log("Candidats extraits:", allCandidates);
    } catch (error) {
      console.error("Erreur lors de la récupération des élections:", error);
      toast({
        title: "Erreur",
        description: "Impossible de récupérer les élections",
        variant: "destructive"
      });
    }
  };

  // Fonction pour récupérer les votes de l'utilisateur courant
  const fetchUserVotes = async () => {
    try {
      const isAdmin = session?.user?.role === 'ADMIN';
      const endpoint = isAdmin ? '/api/admin/votes' : '/api/votes';
      
      console.log("Récupération des votes depuis:", endpoint);
      const response = await axios.get(endpoint);
      console.log("Votes récupérés:", response.data);
      setUserVotes(response.data);
    } catch (error: any) {
      console.error("Erreur lors de la récupération des votes:", error);
      console.log("Détails de l'erreur:", error.response?.data);
      console.log("Statut HTTP:", error.response?.status);
      
      // Ne pas afficher de toast pour les erreurs 404 afin de ne pas perturber l'expérience utilisateur
      if (error.response?.status !== 404) {
        toast({
          title: "Erreur",
          description: "Impossible de récupérer les votes",
          variant: "destructive"
        });
      }
      // Initialiser avec un tableau vide en cas d'erreur
      setUserVotes([]);
    }
  };

  // Fonction pour récupérer les statistiques (uniquement pour admin)
  const fetchStats = async () => {
    if (session?.user?.role !== 'ADMIN') return;
    
    try {
      const response = await axios.get('/api/admin/stats');
      setStats(response.data);
    } catch (error: any) {
      console.error("Erreur lors de la récupération des statistiques:", error);
      // Ne pas afficher de toast pour les erreurs 404 afin de ne pas perturber l'expérience utilisateur
      if (error.response?.status !== 404) {
        toast({
          title: "Erreur",
          description: "Impossible de récupérer les statistiques",
          variant: "destructive"
        });
      }
      // Garder les valeurs par défaut en cas d'erreur
    }
  };

  // Fonction pour mettre à jour les paramètres utilisateur
  const updateUserSettings = async () => {
    try {
      // Afficher les données qui seront envoyées (pour déboguer)
      console.log("Données envoyées à l'API:", userSettings);
      
      // Appeler l'API pour mettre à jour les paramètres
      const response = await axios.put('/api/settings', userSettings);
      
      if (response.status === 200) {
        // Appliquer le thème sombre si activé avec next-themes
        if (userSettings.darkMode) {
          setTheme('dark');
        } else {
          setTheme('light');
        }
        
        toast({
          title: "Succès",
          description: "Vos paramètres ont été mis à jour",
          variant: "default"
        });
      }
    } catch (error: any) {
      console.error("Erreur lors de la mise à jour des paramètres:", error);
      console.log("Détails de l'erreur:", error.response?.data);
      
      let errorMessage = "Impossible de mettre à jour vos paramètres";
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }
      
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive"
      });
    }
  };

  // Rendu conditionnel pour le chargement
  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-xl">Chargement...</div>
      </div>
    );
  }

  // Vérifier si l'utilisateur est administrateur
  const isAdmin = session?.user?.role === 'ADMIN';

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold">Tableau de bord</h1>
            
            <div className="flex gap-4">
              <Link href="/" className="text-blue-600 hover:underline flex items-center">
                <span className="mr-1">Accueil</span>
              </Link>
              <LogoutButton 
                variant="outline" 
                size="sm" 
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Déconnexion
              </LogoutButton>
            </div>
          </div>
          
          {session?.user && (
            <div className="mb-8 p-6 bg-white rounded-lg shadow-sm">
              <h2 className="text-xl font-semibold mb-2">Bienvenue, {session.user.name || session.user.email}</h2>
              <p className="text-gray-600">Email: {session.user.email}</p>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" size="sm" onClick={() => {
                  console.log("État actuel du dashboard:");
                  console.log("- Session:", session);
                  console.log("- Élections:", elections);
                  console.log("- Candidats:", candidates);
                  console.log("- Votes:", userVotes);
                  console.log("- Stats:", stats);
                  
                  toast({
                    title: "Info de débogage",
                    description: `Élections: ${elections.length}, Candidats: ${candidates.length}, Votes: ${userVotes.length}`,
                    variant: "default"
                  });
                  
                  // Rafraîchir les données
                  fetchElections();
                  fetchUserVotes();
                }}>
                  Déboguer
                </Button>
                <Button variant="outline" size="sm" onClick={fetchDashboardData}>
                  Rafraîchir toutes les données
                </Button>
              </div>
            </div>
          )}
          
          {/* Statistiques - visible uniquement pour les administrateurs */}
          {isAdmin && (
            <div className="mb-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total des électeurs</CardTitle>
                  <Users className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
                  <p className="text-xs text-gray-500">
                    +{stats.recentUsers} nouveaux cette semaine
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Élections actives</CardTitle>
                  <Vote className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.activeElections}</div>
                  <p className="text-xs text-gray-500">
                    sur {stats.totalElections} élections
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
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
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Candidats</CardTitle>
                  <Award className="h-4 w-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{candidates.length}</div>
                  <p className="text-xs text-gray-500">
                    Tous candidats confondus
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
          
          {/* Onglets */}
          <Tabs defaultValue="elections" onValueChange={setActiveTab} className="mb-8">
            <TabsList className="mb-6">
              <TabsTrigger value="elections">
                <Vote className="w-4 h-4 mr-2" />
                Élections
              </TabsTrigger>
              <TabsTrigger value="candidates">
                <Award className="w-4 h-4 mr-2" />
                Candidats
              </TabsTrigger>
              {isAdmin && (
                <TabsTrigger value="statistics">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Statistiques
                </TabsTrigger>
              )}
              <TabsTrigger value="votes">
                <CheckCircle className="w-4 h-4 mr-2" />
                {isAdmin ? 'Tous les votes' : 'Mes votes'}
              </TabsTrigger>
              <TabsTrigger value="settings">
                <Settings className="w-4 h-4 mr-2" />
                Paramètres
              </TabsTrigger>
            </TabsList>
            
            {/* Contenu de l'onglet Élections */}
            <TabsContent value="elections" className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Élections</h2>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={fetchElections}>
                    <svg className="w-4 h-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Rafraîchir
                  </Button>
                  {isAdmin && (
                    <Button onClick={() => setShowNewElectionDialog(true)}>
                      <Plus className="w-4 h-4 mr-2" /> Nouvelle élection
                    </Button>
                  )}
                </div>
              </div>
              
              {elections.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <div className="mb-2">Aucune élection disponible</div>
                  {isAdmin && (
                    <Button variant="outline" onClick={() => setShowNewElectionDialog(true)}>
                      <Plus className="w-4 h-4 mr-2" /> Créer une élection
                    </Button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {elections.map((election) => (
                    <Card key={election.id} className="overflow-hidden">
                      <CardHeader className="pb-2">
                        <CardTitle>{election.title}</CardTitle>
                        <div className="flex items-center text-sm">
                          <Calendar className="w-4 h-4 mr-1 text-gray-500" />
                          <span>
                            {format(new Date(election.startDate), 'dd/MM/yyyy', { locale: fr })} - {format(new Date(election.endDate), 'dd/MM/yyyy', { locale: fr })}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className="pb-2">
                        <p className="text-sm text-gray-600 line-clamp-2">{election.description}</p>
                        <div className="mt-2 flex items-center">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            election.status === 'active' ? 'bg-green-100 text-green-800' :
                            election.status === 'upcoming' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {election.status === 'active' ? 'En cours' :
                             election.status === 'upcoming' ? 'À venir' : 'Terminée'}
                          </span>
                          <span className="ml-2 text-xs text-gray-500">
                            {election._count?.votes || 0} votes
                          </span>
                        </div>
                      </CardContent>
                      <CardFooter className="flex justify-between pt-2">
                        <Link href={`/elections/${election.id}`}>
                          <Button variant="outline" size="sm">
                            Détails
                          </Button>
                        </Link>
                        {isAdmin && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <ChevronDown className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem asChild>
                                <Link href={`/elections/${election.id}/edit`}>
                                  <Edit className="w-4 h-4 mr-2" /> Modifier
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/elections/${election.id}/results`}>
                                  <BarChart3 className="w-4 h-4 mr-2" /> Résultats
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => {
                                setDeleteElectionId(election.id);
                                setShowDeleteElectionDialog(true);
                              }}>
                                <Trash2 className="w-4 h-4 mr-2 text-red-600" /> Supprimer
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
            
            {/* Contenu de l'onglet Candidats */}
            <TabsContent value="candidates" className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Candidats</h2>
                {isAdmin && (
                  <Button onClick={() => setShowNewCandidateDialog(true)}>
                    <Plus className="w-4 h-4 mr-2" /> Nouveau candidat
                  </Button>
                )}
              </div>
              
              {candidates.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <div className="mb-2">Aucun candidat disponible</div>
                  {isAdmin && (
                    <Button variant="outline" onClick={() => setShowNewCandidateDialog(true)}>
                      <Plus className="w-4 h-4 mr-2" /> Ajouter un candidat
                    </Button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {candidates.map((candidate) => (
                    <Card key={candidate.id} className="overflow-hidden">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg">{candidate.name}</CardTitle>
                        {candidate.party && (
                          <CardDescription>{candidate.party}</CardDescription>
                        )}
                      </CardHeader>
                      <CardContent className="pb-2">
                        {candidate.election && (
                          <Link href={`/elections/${candidate.election.id}`} className="text-sm text-blue-600 hover:underline">
                            {candidate.election.title}
                          </Link>
                        )}
                        {candidate.description && (
                          <p className="text-sm text-gray-600 mt-2 line-clamp-2">{candidate.description}</p>
                        )}
                      </CardContent>
                      {isAdmin && (
                        <CardFooter className="pt-2 flex justify-end">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <ChevronDown className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem>
                                <Edit className="w-4 h-4 mr-2" /> Modifier
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => {
                                setDeleteCandidateId(candidate.id);
                                setShowDeleteCandidateDialog(true);
                              }}>
                                <Trash2 className="w-4 h-4 mr-2 text-red-600" /> Supprimer
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </CardFooter>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
            
            {/* Contenu de l'onglet Votes */}
            <TabsContent value="votes" className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">{isAdmin ? 'Tous les votes' : 'Mes votes'}</h2>
                {isAdmin && (
                  <Button variant="outline">
                    <FileDown className="w-4 h-4 mr-2" /> Exporter CSV
                  </Button>
                )}
              </div>
              
              {userVotes.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <div className="mb-2">Aucun vote enregistré</div>
                  <Link href="/elections">
                    <Button variant="outline">
                      <Vote className="w-4 h-4 mr-2" /> Voir les élections
                    </Button>
                  </Link>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Élection</TableHead>
                      <TableHead>Candidat</TableHead>
                      {isAdmin && <TableHead>Électeur</TableHead>}
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {userVotes.map((vote) => (
                      <TableRow key={vote.id}>
                        <TableCell>
                          <Link href={`/elections/${vote.electionId}`} className="text-blue-600 hover:underline">
                            {vote.election.title}
                          </Link>
                        </TableCell>
                        <TableCell>{vote.candidate.name}</TableCell>
                        {isAdmin && vote.user && (
                          <TableCell>{vote.user.name || vote.user.email}</TableCell>
                        )}
                        <TableCell className="text-gray-500 text-sm">
                          {format(new Date(vote.createdAt), 'dd/MM/yyyy HH:mm', { locale: fr })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </TabsContent>
            
            {/* Contenu de l'onglet Paramètres */}
            <TabsContent value="settings" className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Paramètres</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Colonne de gauche - Paramètres du compte */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <UserCircle className="w-5 h-5 mr-2 text-blue-600" />
                      Compte
                    </CardTitle>
                    <CardDescription>
                      Gérez les informations de votre compte
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                        Nom complet
                      </label>
                      <Input 
                        id="name" 
                        value={userSettings.name} 
                        onChange={(e) => setUserSettings({...userSettings, name: e.target.value})} 
                        placeholder="Votre nom" 
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                        Adresse e-mail
                      </label>
                      <Input 
                        id="email" 
                        value={userSettings.email} 
                        onChange={(e) => setUserSettings({...userSettings, email: e.target.value})} 
                        placeholder="votre.email@exemple.com" 
                      />
                    </div>
                    <Button onClick={updateUserSettings}>
                      Mettre à jour le profil
                    </Button>
                  </CardContent>
                </Card>
                
                {/* Colonne du centre - Sécurité */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Lock className="w-5 h-5 mr-2 text-green-600" />
                      Sécurité
                    </CardTitle>
                    <CardDescription>
                      Gérez la sécurité de votre compte
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Button variant="outline" className="w-full justify-start">
                      <Lock className="w-4 h-4 mr-2" />
                      Changer le mot de passe
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <Mail className="w-4 h-4 mr-2" />
                      Vérifier l'e-mail
                    </Button>
                    <div className="pt-2">
                      <p className="text-sm font-medium text-gray-700 mb-1">
                        Date de dernière connexion
                      </p>
                      <p className="text-sm text-gray-500">
                        {format(new Date(), 'dd/MM/yyyy HH:mm', { locale: fr })}
                      </p>
                    </div>
                  </CardContent>
                </Card>
                
                {/* Colonne de droite - Préférences */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Settings className="w-5 h-5 mr-2 text-purple-600" />
                      Préférences
                    </CardTitle>
                    <CardDescription>
                      Personnalisez votre expérience
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <Bell className="w-4 h-4 text-gray-700" />
                        <span className="text-sm">Notifications</span>
                      </div>
                      <Button 
                        variant={userSettings.notificationsEnabled ? "default" : "outline"}
                        size="sm"
                        onClick={() => setUserSettings({...userSettings, notificationsEnabled: !userSettings.notificationsEnabled})}
                      >
                        {userSettings.notificationsEnabled ? "Activées" : "Désactivées"}
                      </Button>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <Moon className="w-4 h-4 text-gray-700" />
                        <span className="text-sm">Mode sombre</span>
                      </div>
                      <Button 
                        variant={userSettings.darkMode ? "default" : "outline"}
                        size="sm"
                        onClick={() => setUserSettings({...userSettings, darkMode: !userSettings.darkMode})}
                      >
                        {userSettings.darkMode ? "Activé" : "Désactivé"}
                      </Button>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <Globe className="w-4 h-4 text-gray-700" />
                        <span className="text-sm">Langue</span>
                      </div>
                      <select 
                        className="border rounded px-2 py-1 text-sm"
                        value={userSettings.language}
                        onChange={(e) => setUserSettings({...userSettings, language: e.target.value})}
                      >
                        <option value="en">English</option>
                        <option value="fr">French</option>
                      </select>
                    </div>
                  </CardContent>
                </Card>
                
                {/* Section admin */}
                {isAdmin && (
                  <Card className="md:col-span-3 mt-6">
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <FileCog className="w-5 h-5 mr-2 text-red-600" />
                        Paramètres d'administration
                      </CardTitle>
                      <CardDescription>
                        Options avancées réservées aux administrateurs
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <Button variant="outline" className="justify-start">
                          <UserPlus className="w-4 h-4 mr-2" />
                          Gérer les utilisateurs
                        </Button>
                        <Button variant="outline" className="justify-start">
                          <FileCog className="w-4 h-4 mr-2" />
                          Configuration système
                        </Button>
                        <Button variant="outline" className="justify-start">
                          <FileDown className="w-4 h-4 mr-2" />
                          Sauvegarder les données
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <Toaster />
    </main>
  );
} 