'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Candidate, Election } from '@prisma/client';

const electionFormSchema = z.object({
  title: z.string().min(2, { message: 'Title must be at least 2 characters' }),
  description: z.string().min(10, { message: 'Description must be at least 10 characters' }),
  startDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Please enter a valid start date',
  }),
  endDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Please enter a valid end date',
  }),
  isActive: z.boolean().default(true),
}).refine(
  (data) => new Date(data.endDate) > new Date(data.startDate),
  {
    message: 'End date must be after start date',
    path: ['endDate'],
  }
);

type ElectionFormValues = z.infer<typeof electionFormSchema>;

const candidateSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters' }),
  party: z.string().optional(),
  description: z.string().optional(),
  image: z.string().optional(),
});

type CandidateFormValues = z.infer<typeof candidateSchema>;

interface ElectionFormProps {
  election?: Election & { candidates: Candidate[] };
  mode: 'create' | 'edit';
}

export default function ElectionForm({ election, mode }: ElectionFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [candidates, setCandidates] = useState<CandidateFormValues[]>(
    election?.candidates 
      ? election.candidates.map(c => ({
          name: c.name,
          party: c.party || '',
          description: c.description || '',
          image: c.image || '',
        }))
      : []
  );

  const defaultValues: Partial<ElectionFormValues> = election
    ? {
        title: election.title,
        description: election.description,
        startDate: new Date(election.startDate).toISOString().split('T')[0],
        endDate: new Date(election.endDate).toISOString().split('T')[0],
        isActive: election.isActive,
      }
    : {
        title: '',
        description: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(new Date().setDate(new Date().getDate() + 7)).toISOString().split('T')[0],
        isActive: true,
      };

  const form = useForm<ElectionFormValues>({
    resolver: zodResolver(electionFormSchema),
    defaultValues,
  });

  const addCandidate = () => {
    setCandidates([...candidates, { name: '', party: '', description: '', image: '' }]);
  };

  const removeCandidate = (index: number) => {
    setCandidates(candidates.filter((_, i) => i !== index));
  };

  const updateCandidate = (index: number, field: keyof CandidateFormValues, value: string) => {
    const newCandidates = [...candidates];
    newCandidates[index] = {
      ...newCandidates[index],
      [field]: value,
    };
    setCandidates(newCandidates);
  };

  const validateCandidates = () => {
    if (candidates.length < 2) {
      setError('At least 2 candidates are required');
      return false;
    }

    for (let i = 0; i < candidates.length; i++) {
      const candidate = candidates[i];
      if (!candidate.name || candidate.name.length < 2) {
        setError(`Candidate ${i + 1} name must be at least 2 characters`);
        return false;
      }
    }

    return true;
  };

  const onSubmit = async (data: ElectionFormValues) => {
    setIsSubmitting(true);
    setError('');

    // Validate candidates
    if (!validateCandidates()) {
      setIsSubmitting(false);
      return;
    }

    try {
      const payload = {
        ...data,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        candidates,
      };

      if (mode === 'create') {
        await axios.post('/api/admin/elections', payload);
      } else if (election) {
        await axios.put(`/api/admin/elections/${election.id}`, payload);
      }

      router.push('/admin/elections');
      router.refresh();
    } catch (error: any) {
      console.error('Error submitting election:', error);
      setError(error.response?.data?.error || 'An error occurred while saving the election');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-md">
          {error}
        </div>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Election Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Presidential Election 2024" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                  <div className="space-y-0.5">
                    <FormLabel>Active Status</FormLabel>
                    <FormDescription>
                      Make this election available to voters
                    </FormDescription>
                  </div>
                  <FormControl>
                    <input
                      type="checkbox"
                      checked={field.value}
                      onChange={field.onChange}
                      className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-600"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Provide details about this election..." 
                    className="min-h-[120px]" 
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid gap-6 md:grid-cols-2">
            <FormField
              control={form.control}
              name="startDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Start Date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="endDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>End Date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">Candidates</h3>
              <Button 
                type="button" 
                variant="outline" 
                size="sm" 
                onClick={addCandidate}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Candidate
              </Button>
            </div>

            {candidates.length === 0 ? (
              <div className="text-center p-6 border border-dashed rounded-lg">
                <p className="text-gray-500">No candidates added yet. Add at least 2 candidates.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {candidates.map((candidate, index) => (
                  <Card key={index}>
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start mb-4">
                        <h4 className="font-medium">Candidate {index + 1}</h4>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeCandidate(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <FormLabel htmlFor={`candidate-${index}-name`}>
                            Name *
                          </FormLabel>
                          <Input
                            id={`candidate-${index}-name`}
                            value={candidate.name}
                            onChange={(e) => updateCandidate(index, 'name', e.target.value)}
                            placeholder="Candidate name"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <FormLabel htmlFor={`candidate-${index}-party`}>
                            Party
                          </FormLabel>
                          <Input
                            id={`candidate-${index}-party`}
                            value={candidate.party}
                            onChange={(e) => updateCandidate(index, 'party', e.target.value)}
                            placeholder="Political party"
                            className="mt-1"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <FormLabel htmlFor={`candidate-${index}-description`}>
                            Description
                          </FormLabel>
                          <Textarea
                            id={`candidate-${index}-description`}
                            value={candidate.description}
                            onChange={(e) => updateCandidate(index, 'description', e.target.value)}
                            placeholder="Brief description of the candidate"
                            className="mt-1"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <FormLabel htmlFor={`candidate-${index}-image`}>
                            Image URL
                          </FormLabel>
                          <Input
                            id={`candidate-${index}-image`}
                            value={candidate.image}
                            onChange={(e) => updateCandidate(index, 'image', e.target.value)}
                            placeholder="https://example.com/image.jpg"
                            className="mt-1"
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/admin/elections')}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === 'create' ? 'Create Election' : 'Update Election'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
} 