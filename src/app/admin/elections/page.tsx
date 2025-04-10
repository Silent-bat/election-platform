'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  Eye, Edit, Trash2, Plus, Search, Calendar, MoreHorizontal,
  Check, X, ArrowUpDown, ChevronDown, Users, UserPlus
} from 'lucide-react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// Types
interface Candidate {
  id: string;
  name: string;
  party: string;
  image: string;
}

interface Election {
  id: string;
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  candidatesCount?: number;
  candidates?: Candidate[];
  status: 'upcoming' | 'active' | 'ended';
}

export default function ElectionsPage() {
  const [elections, setElections] = useState<Election[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deleteElectionId, setDeleteElectionId] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    fetchElections();
  }, []);

  const fetchElections = async () => {
    setLoading(true);
    try {
      // Remplacer par un vrai appel API quand disponible
      // const res = await fetch('/api/admin/elections');
      // const data = await res.json();
      
      // Données simulées
      const now = new Date();
      
      setTimeout(() => {
        const mockElections: Election[] = [
          {
            id: 'past-election',
            title: 'Presidential Election 2023',
            description: 'Completed presidential election for the 2023-2028 term',
            startDate: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
            endDate: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
            isActive: true,
            candidatesCount: 3,
            status: 'ended'
          },
          {
            id: 'active-election',
            title: 'Municipal Election 2024',
            description: 'Votez for your preferred candidate in these municipal elections',
            startDate: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
            endDate: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
            isActive: true,
            candidatesCount: 4,
            status: 'active'
          },
          {
            id: 'upcoming-election',
            title: 'Constitutional Referendum',
            description: 'This referendum will determine amendments to the constitution',
            startDate: new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000),
            endDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
            isActive: true,
            candidatesCount: 2,
            status: 'upcoming'
          },
          {
            id: 'upcoming-election-2',
            title: 'Regional Council Election',
            description: 'Election to determine regional council representatives',
            startDate: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000),
            endDate: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000),
            isActive: true,
            candidatesCount: 4,
            status: 'upcoming'
          }
        ];
        
        setElections(mockElections);
        setLoading(false);
      }, 1000);
      
    } catch (error) {
      console.error('Error fetching elections:', error);
      setLoading(false);
    }
  };

  const handleDelete = (id: string) => {
    setDeleteElectionId(id);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (!deleteElectionId) return;
    
    try {
      // Remplacer par un vrai appel API quand disponible
      // await fetch(`/api/admin/elections/${deleteElectionId}`, {
      //   method: 'DELETE'
      // });
      
      // Suppression simulée
      setElections(elections.filter(election => election.id !== deleteElectionId));
      console.log(`Élection ${deleteElectionId} supprimée`);
    } catch (error) {
      console.error('Error deleting election:', error);
    } finally {
      setShowDeleteDialog(false);
      setDeleteElectionId(null);
    }
  };

  const filteredElections = elections.filter(election => {
    // Filtre par recherche
    const matchesSearch = 
      election.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      election.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Filtre par statut
    const matchesStatus = 
      statusFilter === 'all' || 
      election.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'upcoming':
        return <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">À venir</Badge>;
      case 'active':
        return <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">En cours</Badge>;
      case 'ended':
        return <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200">Terminée</Badge>;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Gestion des élections</h1>
        <Link href="/admin/elections/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nouvelle élection
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Liste des élections</CardTitle>
          <CardDescription>
            Gérez toutes les élections et référendums de votre plateforme
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input 
                placeholder="Rechercher une élection..." 
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full sm:w-auto">
                  Statut: {statusFilter === 'all' ? 'Tous' : statusFilter === 'active' ? 'En cours' : statusFilter === 'upcoming' ? 'À venir' : 'Terminées'}
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setStatusFilter('all')}>
                  Tous
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatusFilter('active')}>
                  En cours
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatusFilter('upcoming')}>
                  À venir
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatusFilter('ended')}>
                  Terminées
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[250px]">Élection</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Candidats</TableHead>
                  <TableHead>Début</TableHead>
                  <TableHead>Fin</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredElections.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-gray-500">
                      Aucune élection trouvée
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredElections.map((election) => (
                    <TableRow key={election.id}>
                      <TableCell className="font-medium">
                        <div>
                          <div>{election.title}</div>
                          <div className="text-sm text-gray-500 truncate max-w-[250px]">{election.description}</div>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(election.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4 text-gray-400" />
                          <span>{election.candidatesCount}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {format(election.startDate, 'dd MMM yyyy', { locale: fr })}
                      </TableCell>
                      <TableCell>
                        {format(election.endDate, 'dd MMM yyyy', { locale: fr })}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/admin/elections/${election.id}`}>
                            <Button variant="outline" size="icon">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Link href={`/admin/elections/${election.id}/edit`}>
                            <Button variant="outline" size="icon">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Link href={`/admin/elections/${election.id}/candidates`}>
                            <Button variant="outline" size="icon">
                              <UserPlus className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button 
                            variant="outline" 
                            size="icon" 
                            className="text-red-500 hover:text-red-600"
                            onClick={() => handleDelete(election.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          <div className="text-sm text-gray-500">
            {filteredElections.length} élection{filteredElections.length !== 1 ? 's' : ''} trouvée{filteredElections.length !== 1 ? 's' : ''}
          </div>
        </CardFooter>
      </Card>

      {/* Dialogue de confirmation de suppression */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer cette élection ? Cette action est irréversible et supprimera tous les votes et candidats associés.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
} 