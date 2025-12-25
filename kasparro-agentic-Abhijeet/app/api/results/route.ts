import { createClient } from "@/lib/supabase/server"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const productId = searchParams.get("productId")

    if (!productId) {
      return Response.json({ error: "Product ID is required" }, { status: 400 })
    }

    const supabase = await createClient()

    // Fetch all generated pages
    const { data: pages, error: pagesError } = await supabase
      .from("generated_pages")
      .select("*")
      .eq("product_id", productId)
      .order("created_at", { ascending: false })

    if (pagesError) {
      throw pagesError
    }

    // Fetch agent logs for the latest execution
    const latestPage = pages?.[0]
    const executionId = latestPage?.agent_metadata?.executionId

    let logs = []
    if (executionId) {
      const { data: logsData } = await supabase
        .from("agent_logs")
        .select("*")
        .eq("execution_id", executionId)
        .order("created_at", { ascending: true })

      logs = logsData || []
    }

    // Fetch questions
    const { data: questions } = await supabase
      .from("generated_questions")
      .select("*")
      .eq("product_id", productId)
      .order("created_at", { ascending: false })
      .limit(15)

    return Response.json({
      pages: pages || [],
      logs,
      questions: questions || [],
    })
  } catch (error) {
    console.error("[v0] Results API error:", error)
    return Response.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 })
  }
}
