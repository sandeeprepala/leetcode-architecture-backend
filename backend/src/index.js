import express from "express"
import cors from "cors"  // ✅ Add this
import { createClient } from "redis"

async function bootstrap() {
  const app = express()
  
  // ✅ Enable CORS for all origins
  app.use(cors())
  
  app.use(express.json())

  const client = createClient()
  client.on("error", (err) => console.error("Redis Client Error", err))
  await client.connect()

  const subscriber = client.duplicate()
  await subscriber.connect()

  await subscriber.subscribe("processed", (message) => {
    const data = JSON.parse(message)
    console.log("📩 [Backend] Received processed event:", data)
  })

  app.post("/submit", async (req, res) => {
    const { problemId, userId, code, language } = req.body

    if (!problemId || !userId || !code || !language) {
      return res.status(400).json({ 
        message: "❌ Missing required fields" 
      })
    }

    try {
      await client.lPush(
        "submissions",
        JSON.stringify({ problemId, userId, code, language })
      )
      
      console.log(`✅ Submission queued for user ${userId}`)
      
      res.json({ 
        message: "✅ Submission received and queued",
        userId,
        problemId
      })
    } catch (err) {
      console.error("Redis lPush error:", err)
      res.status(500).json({ message: "❌ Error processing submission" })
    }
  })

  app.get("/health", (req, res) => {
    res.json({ status: "OK" })
  })

  const port = process.env.PORT || 3000
  app.listen(port, () =>
    console.log(`🚀 Backend server running at http://localhost:${port}`)
  )
}

bootstrap()
