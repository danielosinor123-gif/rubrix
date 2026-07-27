import { Settings, Key, Database, RefreshCw } from 'lucide-react'

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-600 to-gray-400 flex items-center justify-center"><Settings size={20} className="text-white" /></div>
        <div>
          <h2 className="text-xl font-bold text-white">Settings</h2>
          <p className="text-sm text-gray-400">Configure application settings</p>
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card space-y-4">
          <div className="flex items-center gap-2 text-indigo-400"><Key size={18} /><h3 className="font-medium">API Configuration</h3></div>
          <p className="text-xs text-gray-500">The backend reads the <code className="text-indigo-400 bg-gray-800 px-1 rounded">GROQ_API_KEY</code> from the <code className="text-indigo-400 bg-gray-800 px-1 rounded">.env</code> file.</p>
          <div className="bg-gray-950 rounded-lg p-3"><code className="text-xs text-gray-400">GROQ_API_KEY=gsk_your_key_here<br />DATABASE_URL=sqlite+aiosqlite:///./rubrics_expert.db<br />MODEL_NAME=llama-3.3-70b-versatile</code></div>
        </div>
        <div className="card space-y-4">
          <div className="flex items-center gap-2 text-emerald-400"><Database size={18} /><h3 className="font-medium">Database</h3></div>
          <p className="text-xs text-gray-500">SQLite is used by default. All rubrics, evaluations, and schemas are stored locally.</p>
          <div className="bg-gray-950 rounded-lg p-3"><p className="text-xs text-gray-400">File: <code className="text-emerald-400">rubrics_expert.db</code></p></div>
        </div>
        <div className="card space-y-4">
          <div className="flex items-center gap-2 text-purple-400"><RefreshCw size={18} /><h3 className="font-medium">AI Model</h3></div>
          <p className="text-xs text-gray-500">Powered by Groq. Default: <code className="text-purple-400 bg-gray-800 px-1 rounded">llama-3.3-70b-versatile</code>. JSON uses <code className="text-purple-400 bg-gray-800 px-1 rounded">llama-3.1-8b-instant</code>.</p>
        </div>
        <div className="card space-y-4">
          <div className="flex items-center gap-2 text-amber-400"><Settings size={18} /><h3 className="font-medium">Export Formats</h3></div>
          <p className="text-xs text-gray-500">Export evaluations in JSON, CSV, or PDF format.</p>
        </div>
      </div>
    </div>
  )
}
