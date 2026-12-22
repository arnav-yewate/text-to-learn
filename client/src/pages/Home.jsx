import { useEffect, useState } from 'react';
import { checkHealth } from '../utils/api';

function Home() {
  const [status, setStatus] = useState('Checking backend...');

  useEffect(() => {
    checkHealth()
      .then((data) => setStatus(`Backend connected: ${JSON.stringify(data)}`))
      .catch((err) => setStatus(`Error: ${err.message}`));
  }, []);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white p-6">
      <h1 className="text-3xl font-bold mb-4">Text to Learn</h1>
      <p className="text-sm text-emerald-400">{status}</p>
    </main>
  );
}

export default Home;