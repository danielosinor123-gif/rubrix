const API_BASE = '/api'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || `HTTP ${res.status}`)
  }
  return res.json()
}

export const api = {
  // JSON
  textToJson: (text: string) =>
    request<{ success: boolean; data: unknown }>('/json/text-to-json', {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),

  validateJson: (content: string) =>
    request<{ valid: boolean; error?: string; parsed?: unknown; formatted?: string; minified?: string }>(
      '/json/validate',
      { method: 'POST', body: JSON.stringify({ content }) }
    ),

  formatJson: (content: string) =>
    request<{ success: boolean; formatted?: string; error?: string }>('/json/format', {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),

  minifyJson: (content: string) =>
    request<{ success: boolean; minified?: string; error?: string }>('/json/minify', {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),

  generateSchema: (content: string, sourceType: string = 'json') =>
    request<{ success: boolean; schema?: unknown; error?: string }>('/json/generate-schema', {
      method: 'POST',
      body: JSON.stringify({ content, source_type: sourceType }),
    }),

  // Rubrics
  generateRubric: (taskDescription: string, name: string = 'Untitled Rubric') =>
    request<{ success: boolean; id: number; name: string; task_description: string; criteria: Criterion[] }>(
      '/rubrics/generate',
      { method: 'POST', body: JSON.stringify({ task_description: taskDescription, name }) }
    ),

  listRubrics: () =>
    request<Array<{ id: number; name: string; task_description: string; created_at: string }>>('/rubrics/'),

  getRubric: (id: number) =>
    request<{ id: number; name: string; task_description: string; criteria: Criterion[]; created_at: string }>(
      `/rubrics/${id}`
    ),

  saveRubric: (name: string, taskDescription: string, rubricData: unknown) =>
    request<{ success: boolean; id: number }>('/rubrics/save', {
      method: 'POST',
      body: JSON.stringify({ name, task_description: taskDescription, rubric_data: rubricData }),
    }),

  deleteRubric: (id: number) =>
    request<{ success: boolean }>(`/rubrics/${id}`, { method: 'DELETE' }),

  // Evaluation
  evaluate: (question: string, referenceAnswer: string, aiAnswer: string, rubricId?: number, rubricData?: unknown) =>
    request<{ success: boolean; id: number; scores: Record<string, ScoreDetail>; overall_score: number; strengths: string[]; weaknesses: string[]; recommendations: string[] }>(
      '/evaluate/',
      {
        method: 'POST',
        body: JSON.stringify({
          question,
          reference_answer: referenceAnswer,
          ai_answer: aiAnswer,
          rubric_id: rubricId,
          rubric_data: rubricData,
        }),
      }
    ),

  compare: (question: string, referenceAnswer: string, responses: Record<string, string>, rubricId?: number, rubricData?: unknown) =>
    request<{ success: boolean; results: Record<string, EvaluationResult>; winner: string; winner_reasons: string[]; ranking: string[] }>(
      '/evaluate/compare',
      {
        method: 'POST',
        body: JSON.stringify({
          question,
          reference_answer: referenceAnswer,
          responses,
          rubric_id: rubricId,
          rubric_data: rubricData,
        }),
      }
    ),

  evaluateFile: (question: string, referenceAnswer: string, file: File, rubricId?: number) => {
    const form = new FormData()
    form.append('file', file)
    form.append('question', question)
    form.append('reference_answer', referenceAnswer)
    if (rubricId) form.append('rubric_id', String(rubricId))
    return fetch(`${API_BASE}/evaluate/file`, { method: 'POST', body: form }).then((r) => r.json())
  },

  getEvaluationHistory: () =>
    request<Array<{ id: number; question: string; overall_score: number; created_at: string }>>('/evaluate/history'),

  getEvaluation: (id: number) =>
    request<{
      id: number
      question: string
      reference_answer: string
      ai_answer: string
      rubric: unknown
      evaluation: EvaluationResult
      overall_score: number
      created_at: string
    }>(`/evaluate/history/${id}`),

  // History
  getHistory: () =>
    request<HistoryItem[]>('/history/'),

  // Export
  exportEvaluation: (id: number, format: string) =>
    `${API_BASE}/export/evaluation/${id}/${format}`,
}
