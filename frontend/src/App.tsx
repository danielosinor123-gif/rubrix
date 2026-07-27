import { useState, type ReactNode } from 'react'
import {
  Home,
  FileJson,
  CheckSquare,
  ClipboardList,
  BarChart3,
  GitCompare,
  Clock,
  Settings,
  Menu,
  X,
} from 'lucide-react'
import { Toaster } from 'react-hot-toast'
import HomePage from './pages/HomePage'
import JsonGeneratorPage from './pages/JsonGeneratorPage'
import JsonValidatorPage from './pages/JsonValidatorPage'
import RubricBuilderPage from './pages/RubricBuilderPage'
import EvaluationPage from './pages/EvaluationPage'
import ComparePage from './pages/ComparePage'
import HistoryPage from './pages/HistoryPage'
import SettingsPage from './pages/SettingsPage'

interface TabInfo {
  id: string
  label: string
  icon: ReactNode
}

const tabs: TabInfo[] = [
  { id: 'home', label: 'Home', icon: <Home size={18} /> },
  { id: 'json-generator', label: 'JSON Generator', icon: <FileJson size={18} /> },
  { id: 'json-validator', label: 'JSON Validator', icon: <CheckSquare size={18} /> },
  { id: 'rubric-builder', label: 'Rubric Builder', icon: <ClipboardList size={18} /> },
  { id: 'evaluation', label: 'Evaluation', icon: <BarChart3 size={18} /> },
  { id: 'compare', label: 'Compare Models', icon: <GitCompare size={18} /> },
  { id: 'history', label: 'History', icon: <Clock size={18} /> },
  { id: 'settings', label: 'Settings', icon: <Settings size={18} /> },
]

function App() {
  const [activeTab, setActiveTab] = useState('home')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const renderPage = () => {
    switch (activeTab) {
      case 'home':
        return <HomePage onNavigate={setActiveTab} />
      case 'json-generator':
        return <JsonGeneratorPage />
      case 'json-validator':
        return <JsonValidatorPage />
      case 'rubric-builder':
        return <RubricBuilderPage />
      case 'evaluation':
        return <EvaluationPage />
      case 'compare':
        return <ComparePage />
      case 'history':
        return <HistoryPage onNavigate={setActiveTab} />
      case 'settings':
        return <SettingsPage />
      default:
        return <HomePage onNavigate={setActiveTab} />
    }
  }

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100">
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#1f2937', color: '#f3f4f6', border: '1px solid #374151' },
        }}
      />

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-gray-900 border-r border-gray-800 transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } flex flex-col`}
      >
        <div className="p-5 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <FileJson size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white">Rubrix</h1>
              <p className="text-[10px] text-gray-500">AI Evaluation Platform</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id)
                setSidebarOpen(false)
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/20'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <p className="text-[10px] text-gray-600 text-center">v1.0.0 — Rubrix</p>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="sticky top-0 z-30 bg-gray-950/80 backdrop-blur-sm border-b border-gray-800 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-4 text-gray-400 hover:text-white"
          >
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        <div className="p-4 lg:p-8 max-w-7xl mx-auto animate-fadeIn">{renderPage()}</div>
      </main>
    </div>
  )
}

export default App
