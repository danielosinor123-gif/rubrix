import { useState } from 'react'
import { FileJson, Loader2, Copy, Check } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../services/api'

export default function JsonGeneratorPage() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleGenerate = async () => {
    if (!input.trim()) {
      toast.error('Please enter some text')
      return
    }
    setLoading(true)
    try {
      const res = await api.textToJson(input)
      setOutput(JSON.stringify(res.data, null, 2))
      toast.success('JSON generated successfully')
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Generation failed'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleClear = () => {
    setInput('')
    setOutput('')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-400 flex items-center justify-center">
          <FileJson size={20} className="text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">JSON Generator</h2>
          <p className="text-sm text-gray-400">Convert unstructured text into structured JSON</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card space-y-3">
          <label className="text-sm font-medium text-gray-300">Input Text</label>
          <textarea
            className="textarea-field min-h-[200px]"
            placeholder="e.g. John is 22 years old and lives in Abuja..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <div className="flex gap-2">
            <button className="btn-primary flex-1 flex items-center justify-center gap-2" onClick={handleGenerate} disabled={loading}>
              {loading ? <Loader2 size={16} className="animate-spin" /> : <FileJson size={16} />}
              {loading ? 'Generating...' : 'Generate JSON'}
            </button>
            <button className="btn-secondary" onClick={handleClear}>Clear</button>
          </div>
        </div>

        <div className="card space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">Generated JSON</label>
            {output && (
              <button onClick={handleCopy} className="text-gray-400 hover:text-white transition-colors">
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            )}
          </div>
          <pre className="bg-gray-950 rounded-lg p-4 min-h-[200px] text-sm text-gray-300 overflow-auto whitespace-pre-wrap font-mono">
            {output || 'Output will appear here...'}
          </pre>
        </div>
      </div>
    </div>
  )
}
