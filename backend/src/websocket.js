import express from "express"
import { createServer } from "http"
import { Server } from "socket.io"
import { createClient } from "redis"

async function createWebSocketServer(port) {
  const app = express()
  const httpServer = createServer(app)
  const io = new Server(httpServer, {
    cors: { origin: "*" }
  })

  // Redis subscriber for receiving processed results
  const subscriber = createClient()
  await subscriber.connect()

  // Subscribe to the "processed" channel
  await subscriber.subscribe("processed", (message) => {
    const data = JSON.parse(message)
    console.log(`[WS-${port}] 📩 Received result for user ${data.userId}`)

    const { userId, problemId, status, result } = data

    // Emit to specific user if connected to this server
    io.to(`user:${userId}`).emit("submission-result", {
      problemId,
      status,
      result
    })

    console.log(`[WS-${port}] ✅ Sent result to user:${userId}`)
  })

  // Handle WebSocket connections
  io.on("connection", (socket) => {
    console.log(`[WS-${port}] 🔌 Client connected: ${socket.id}`)

    // User registers with their userId
    socket.on("register", (userId) => {
      socket.join(`user:${userId}`)
      console.log(`[WS-${port}] User ${userId} registered`)
      
      // Send confirmation
      socket.emit("registered", { userId, message: "Successfully registered" })
    })

    socket.on("disconnect", () => {
      console.log(`[WS-${port}] ❌ Client disconnected: ${socket.id}`)
    })
  })

  // Health check
  app.get("/health", (req, res) => {
    res.json({ status: "OK", port })
  })

  httpServer.listen(port, () => {
    console.log(`🚀 WebSocket server running on port ${port}`)
  })
}

const PORT = process.env.PORT || 4000
createWebSocketServer(PORT)
