"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { createClient } from "@/lib/supabase/client"
import { Bot, CheckCircle2, Zap, FileText, ShoppingBag, Database } from "lucide-react"

interface Product {
  id: string
  name: string
  concentration: string
  price: string
}

interface GenerationResult {
  success: boolean
  executionId?: string
  totalExecutionTime?: number
  error?: string
}

interface AgentLog {
  id: string
  agent_name: string
  agent_role: string
  tokens_used: number
  execution_time_ms: number
  status: string
  created_at: string
}

interface Page {
  id: string
  page_type: string
  content: Record<string, unknown>
  created_at: string
}

export default function Home() {
  const [product, setProduct] = useState<Product | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [result, setResult] = useState<GenerationResult | null>(null)
  const [pages, setPages] = useState<Page[]>([])
  const [logs, setLogs] = useState<AgentLog[]>([])
  const [hasResults, setHasResults] = useState(false)

  useEffect(() => {
    loadProduct()
  }, [])

  const loadProduct = async () => {
    const supabase = createClient()
    const { data } = await supabase.from("products").select("*").limit(1).single()

    if (data) {
      setProduct(data as Product)
      // Check if results already exist
      await loadResults(data.id)
    }
  }

  const loadResults = async (productId: string) => {
    try {
      const response = await fetch(`/api/results?productId=${productId}`)
      const data = await response.json()

      if (data.pages && data.pages.length > 0) {
        setPages(data.pages)
        setLogs(data.logs || [])
        setHasResults(true)
      }
    } catch (error) {
      console.error("Failed to load results:", error)
    }
  }

  const handleGenerate = async () => {
    if (!product) return

    setIsGenerating(true)
    setResult(null)

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }),
      })

      const data = await response.json()
      setResult(data)

      if (data.success) {
        // Reload results after generation
        await loadResults(product.id)
      }
    } catch (error) {
      setResult({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const faqPage = pages.find((p) => p.page_type === "faq")
  const productPage = pages.find((p) => p.page_type === "product")
  const comparisonPage = pages.find((p) => p.page_type === "comparison")

  const totalTokens = logs.reduce((sum, log) => sum + (log.tokens_used || 0), 0)
  const totalTime = logs.reduce((sum, log) => sum + (log.execution_time_ms || 0), 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Bot className="w-12 h-12 text-blue-600" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Multi-Agent Content Generation
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Production-grade agentic system using AI SDK, LangGraph patterns, and Supabase for real-time content
            generation
          </p>
        </div>

        {/* Product Info */}
        {product && (
          <Card className="mb-8 border-2">
            <CardHeader>
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-blue-600" />
                <CardTitle>Product Data</CardTitle>
              </div>
              <CardDescription>Source data from Supabase database</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Product Name</p>
                  <p className="text-lg font-semibold">{product.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Concentration</p>
                  <p className="text-lg font-semibold">{product.concentration}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Price</p>
                  <p className="text-lg font-semibold">{product.price}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Generate Button */}
        <div className="text-center mb-8">
          <Button onClick={handleGenerate} disabled={isGenerating || !product} size="lg" className="text-lg px-8 py-6">
            {isGenerating ? (
              <>
                <Spinner className="mr-2" />
                Agents Working...
              </>
            ) : (
              <>
                <Zap className="mr-2" />
                {hasResults ? "Regenerate Content" : "Generate Content"}
              </>
            )}
          </Button>
        </div>

        {/* Generation Status */}
        {result && (
          <Card className={`mb-8 ${result.success ? "border-green-500" : "border-red-500"}`}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                {result.success ? (
                  <>
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                    <div>
                      <p className="font-semibold text-green-600">Generation Complete!</p>
                      <p className="text-sm text-muted-foreground">
                        Execution ID: {result.executionId} • Time: {result.totalExecutionTime}ms
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center">
                      <span className="text-red-600 text-xl">!</span>
                    </div>
                    <div>
                      <p className="font-semibold text-red-600">Generation Failed</p>
                      <p className="text-sm text-muted-foreground">{result.error}</p>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Agent Execution Logs */}
        {logs.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-purple-600" />
                <CardTitle>Agent Execution Pipeline</CardTitle>
              </div>
              <CardDescription>Real-time agent orchestration with LLM tracking</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {logs.map((log, index) => (
                  <div key={log.id} className="flex items-center justify-between p-4 border rounded-lg bg-slate-50">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-semibold">{log.agent_name}</p>
                        <p className="text-sm text-muted-foreground">{log.agent_role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-medium">{log.tokens_used.toLocaleString()} tokens</p>
                        <p className="text-xs text-muted-foreground">{log.execution_time_ms}ms</p>
                      </div>
                      <Badge variant={log.status === "success" ? "default" : "destructive"}>{log.status}</Badge>
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-between p-4 border-2 rounded-lg bg-blue-50 border-blue-200">
                  <p className="font-bold text-blue-900">Total Pipeline Metrics</p>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-sm font-medium text-blue-900">{totalTokens.toLocaleString()} tokens</p>
                      <p className="text-xs text-blue-700">Total LLM usage</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-blue-900">{totalTime}ms</p>
                      <p className="text-xs text-blue-700">Total execution time</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Generated Pages */}
        {pages.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-green-600" />
                <CardTitle>Generated Content Pages</CardTitle>
              </div>
              <CardDescription>Machine-readable JSON outputs from agent collaboration</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="faq" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="faq">FAQ Page</TabsTrigger>
                  <TabsTrigger value="product">Product Page</TabsTrigger>
                  <TabsTrigger value="comparison">Comparison Page</TabsTrigger>
                </TabsList>

                <TabsContent value="faq" className="mt-6">
                  {faqPage ? (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-2xl font-bold mb-2">{(faqPage.content as { title: string }).title}</h3>
                        <p className="text-muted-foreground">
                          {(faqPage.content as { description: string }).description}
                        </p>
                      </div>
                      <div className="space-y-4">
                        {(
                          (faqPage.content as { faqs: Array<{ category: string; question: string; answer: string }> })
                            .faqs || []
                        ).map((faq, idx) => (
                          <Card key={idx}>
                            <CardHeader>
                              <div className="flex items-start justify-between">
                                <CardTitle className="text-lg">{faq.question}</CardTitle>
                                <Badge variant="outline">{faq.category}</Badge>
                              </div>
                            </CardHeader>
                            <CardContent>
                              <p className="text-muted-foreground">{faq.answer}</p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                      <details className="mt-6">
                        <summary className="cursor-pointer font-semibold mb-2">View JSON Output</summary>
                        <pre className="bg-slate-900 text-slate-50 p-4 rounded-lg overflow-x-auto text-xs">
                          {JSON.stringify(faqPage.content, null, 2)}
                        </pre>
                      </details>
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">No FAQ page generated yet</p>
                  )}
                </TabsContent>

                <TabsContent value="product" className="mt-6">
                  {productPage ? (
                    <div className="space-y-6">
                      <div className="text-center">
                        <h3 className="text-3xl font-bold mb-2">{(productPage.content as { title: string }).title}</h3>
                        <p className="text-xl text-blue-600 mb-4">
                          {(productPage.content as { tagline: string }).tagline}
                        </p>
                        <p className="text-muted-foreground max-w-2xl mx-auto">
                          {(productPage.content as { description: string }).description}
                        </p>
                      </div>

                      <Card>
                        <CardHeader>
                          <CardTitle>Key Features</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {(
                              (productPage.content as { keyFeatures: Array<{ title: string; description: string }> })
                                .keyFeatures || []
                            ).map((feature, idx) => (
                              <div key={idx} className="p-4 border rounded-lg">
                                <h4 className="font-semibold mb-2">{feature.title}</h4>
                                <p className="text-sm text-muted-foreground">{feature.description}</p>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>

                      <details className="mt-6">
                        <summary className="cursor-pointer font-semibold mb-2">View JSON Output</summary>
                        <pre className="bg-slate-900 text-slate-50 p-4 rounded-lg overflow-x-auto text-xs">
                          {JSON.stringify(productPage.content, null, 2)}
                        </pre>
                      </details>
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">No product page generated yet</p>
                  )}
                </TabsContent>

                <TabsContent value="comparison" className="mt-6">
                  {comparisonPage ? (
                    <div className="space-y-6">
                      <h3 className="text-2xl font-bold text-center">
                        {(comparisonPage.content as { title: string }).title}
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card>
                          <CardHeader>
                            <CardTitle>
                              {(comparisonPage.content as { productA: { name: string } }).productA.name}
                            </CardTitle>
                            <CardDescription>Product A</CardDescription>
                          </CardHeader>
                          <CardContent>
                            <p className="text-lg font-semibold mb-2">
                              {(comparisonPage.content as { productA: { price: string } }).productA.price}
                            </p>
                            <p className="text-sm text-muted-foreground mb-4">
                              {
                                (comparisonPage.content as { productA: { concentration: string } }).productA
                                  .concentration
                              }
                            </p>
                            <h4 className="font-semibold mb-2">Strengths:</h4>
                            <ul className="text-sm space-y-1">
                              {(
                                (comparisonPage.content as { productA: { strengths: string[] } }).productA.strengths ||
                                []
                              ).map((s, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
                                  <span>{s}</span>
                                </li>
                              ))}
                            </ul>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader>
                            <CardTitle>
                              {(comparisonPage.content as { productB: { name: string } }).productB.name}
                            </CardTitle>
                            <CardDescription>Product B (AI-Generated Competitor)</CardDescription>
                          </CardHeader>
                          <CardContent>
                            <p className="text-lg font-semibold mb-2">
                              {(comparisonPage.content as { productB: { price: string } }).productB.price}
                            </p>
                            <p className="text-sm text-muted-foreground mb-4">
                              {
                                (comparisonPage.content as { productB: { concentration: string } }).productB
                                  .concentration
                              }
                            </p>
                            <h4 className="font-semibold mb-2">Strengths:</h4>
                            <ul className="text-sm space-y-1">
                              {(
                                (comparisonPage.content as { productB: { strengths: string[] } }).productB.strengths ||
                                []
                              ).map((s, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
                                  <span>{s}</span>
                                </li>
                              ))}
                            </ul>
                          </CardContent>
                        </Card>
                      </div>

                      <details className="mt-6">
                        <summary className="cursor-pointer font-semibold mb-2">View JSON Output</summary>
                        <pre className="bg-slate-900 text-slate-50 p-4 rounded-lg overflow-x-auto text-xs">
                          {JSON.stringify(comparisonPage.content, null, 2)}
                        </pre>
                      </details>
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">No comparison page generated yet</p>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
