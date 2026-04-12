import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';

export default async function Page() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  if (!supabase) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Supabase Not Configured</h1>
          <p className="text-gray-400">
            Set <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY</code> in your <code>.env.local</code> file.
          </p>
        </div>
      </div>
    );
  }

  const { data: leads } = await supabase.from('leads').select();

  return (
    <div className="min-h-screen p-8">
      <h1 className="text-2xl font-bold mb-4">Supabase Connection Test</h1>
      <p className="mb-4 text-gray-400">Leads in database: {leads?.length ?? 0}</p>
      <ul>
        {leads?.map((lead) => (
          <li key={lead.id} className="mb-2">{lead.name} — {lead.email}</li>
        ))}
      </ul>
    </div>
  );
}
