import { createClient } from "redis"

const client = createClient()

async function main() {
  await client.connect()
  console.log("🔧 Worker started, waiting for submissions...")
  
  while (1) {
    const response = await client.brPop("submissions", 0)
    const submission = response.element
    const { userId, problemId, code, language } = JSON.parse(submission)

    console.log(`⚙️ Processing submission for user ${userId}, problem ${problemId}`)

    // Simulate processing (replace with actual code execution logic)
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Publish result to pub/sub with userId at top level
    await client.publish("processed", JSON.stringify({
      userId,
      problemId,
      status: "success",
      message: "Submission processed successfully",
      result: {
        code,
        language,
        output: "Test passed",
        executionTime: "1.2s",
        testCasesPassed: "10/10"
      }
    }))

    console.log(`✅ Published result for user ${userId}`)
  }
}

main()
