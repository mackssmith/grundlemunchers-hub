import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css'; // This replaces your style.css link!
import { getSleeperData, TARGET_LEAGUES } from '@/lib/sleeper';

// This replaces the <title> tag in your HTML <head>
export const metadata: Metadata = {
  title: 'Fantasy Football Hub',
  description: 'GrundleMunchers Fantasy Football Hub',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Fetch the leagues for the dynamic nav bar
  const leagues = await getSleeperData(TARGET_LEAGUES);

  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 min-h-screen flex flex-col">
        
        {/* Your <nav> translated to Tailwind CSS */}
        <nav className="bg-slate-900 text-white p-4 shadow-md">
          <div className="max-w-4xl mx-auto flex flex-wrap gap-6 items-center">
            <Link href="/" className="font-bold text-lg hover:text-blue-400 transition-colors">
              Home
            </Link>
            
            {/* Loop through the leagues for the nav links */}
            {Object.entries(leagues).map(([id, data]) => (
              <Link 
                key={id} 
                href={`/league/${id}`} 
                className="hover:text-blue-400 transition-colors text-sm font-medium"
              >
                {data.name}
              </Link>
            ))}
          </div>
        </nav>

        {/* This is your {% block content %} */}
        <main className="flex-grow">
          {children}
        </main>
        
      </body>
    </html>
  );
}