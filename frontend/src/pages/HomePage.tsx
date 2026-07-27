import {
  FileJson,
  CheckSquare,
  ClipboardList,
  BarChart3,
  GitCompare,
  Sparkles,
} from 'lucide-react'

interface Props {
  onNavigate: (tab: string) => void
}

const features = [
  {
    tab: 'json-generator',
    icon: <FileJson size={28} />,
    title: 'JSON Generator',
    desc: 'Convert unstructured text to structured JSON using AI',
    color: 'from-blue-600 to-blue-400',
  },
  {
    tab: 'json-validator',
    icon: <CheckSquare size={28} />,
    title: 'JSON Validator',
    desc: 'Validate, format, minify, and generate JSON schemas',
    color: 'from-emerald-600 to-emerald-400',
  },
  {
    tab: 'rubric-builder',
    icon: <ClipboardList size={28} />,
    title: 'Rubric Builder',
    desc: 'Generate professional evaluation rubrics for any task',
    color: 'from-purple-600 to-purple-400',
  },
  {
    tab: 'evaluation',
    icon: <BarChart3 size={28} />,
    title: 'AI Evaluator',
    desc: 'Score AI responses consistently with detailed reasoning',
    color: 'from-amber-600 to-amber-400',
  },
  {
    tab: 'compare',
    icon: <GitCompare size={28} />,
    title: 'Compare Models',
    desc: 'Compare GPT, Claude, Gemini, Llama and more',
    color: 'from-rose-600 to-rose-400',
  },
]

export default function HomePage({ onNavigate }: Props) {
  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 mb-6 animate-pulse-glow">
          <Sparkles size={32} className="text-indigo-400" />
        </div>
        <h1 className="text-4xl lg:text-5xl font-bold text-white mb-3">
            <span className="text-indigo-400">Rubrix</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          AI-powered platform for JSON processing, rubric generation, and response evaluation.
          Powered by Groq.
        </p>
      </div>

      {/* Feature cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {features.map((f) => (
          <button
            key={f.tab}
            onClick={() => onNavigate(f.tab)}
            className="card text-left hover:border-gray-700 transition-all duration-300 group cursor-pointer"
          >
            <div
              className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}
            >
              {f.icon}
            </div>
            <h3 className="text-white font-semibold mb-1">{f.title}</h3>
            <p className="text-gray-400 text-sm">{f.desc}</p>
          </button>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Text to JSON', value: 'AI-Powered' },
          { label: 'Rubric Engine', value: 'Dynamic' },
          { label: 'Export Formats', value: 'JSON, CSV, PDF' },
        ].map((stat) => (
          <div key={stat.label} className="card text-center">
            <div className="text-2xl font-bold text-indigo-400 mb-1">{stat.value}</div>
            <div className="text-xs text-gray-500">{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
