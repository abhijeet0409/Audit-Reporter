interface GroqResponse {
  choices: Array<{
    message: {
      content: string
    }
  }>
  usage: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

export async function callGroq(
  messages: Array<{ role: string; content: string }>,
  model = "llama-3.3-70b-versatile",
  options: {
    temperature?: number
    max_tokens?: number
    response_format?: { type: string }
  } = {},
): Promise<{ content: string; tokensUsed: number }> {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.max_tokens,
      ...(options.response_format && { response_format: options.response_format }),
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Groq API error: ${JSON.stringify(error)}`)
  }

  const data: GroqResponse = await response.json()
  return {
    content: data.choices[0].message.content,
    tokensUsed: data.usage.total_tokens,
  }
}

export async function callGroqJSON<T>(
  prompt: string,
  model = "llama-3.3-70b-versatile",
): Promise<{ data: T; tokensUsed: number }> {
  const { content, tokensUsed } = await callGroq(
    [
      {
        role: "system",
        content: "You are a helpful assistant. Always respond with valid JSON only, no other text.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    model,
    {
      response_format: { type: "json_object" },
      temperature: 0.7,
    },
  )

  const data = JSON.parse(content) as T
  return { data, tokensUsed }
}
