import ElectionForm from '@/components/admin/ElectionForm';

export default function NewElectionPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Create New Election</h1>
      <ElectionForm mode="create" />
    </div>
  );
} 