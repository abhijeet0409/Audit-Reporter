import { orchestrateContentGeneration } from "@/lib/agents/orchestrator"
import { createClient } from "@/lib/supabase/server"

export async function POST(req: Request) {
  try {
    const { productId } = await req.json()

    if (!productId) {
      return Response.json({ error: "Product ID is required" }, { status: 400 })
    }

    // Verify product exists
    const supabase = await createClient()
    const { data: product } = await supabase.from("products").select("id").eq("id", productId).single()

    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 })
    }

    // Start the orchestration
    const result = await orchestrateContentGeneration(productId)

    return Response.json(result)
  } catch (error) {
    console.error("[v0] Generate API error:", error)
    return Response.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 })
  }
}
