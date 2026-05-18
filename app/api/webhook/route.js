const prisma = require("@/lib/prisma")

export async function POST(request) {
  try {
    const body = await request.json()
    const { eventId, type } = body

    if (!eventId || !type) {
      return Response.json(
        { error: "eventId and type are required" },
        { status: 400 }
      )
    }

    // Check if this webhook event was already processed (idempotency)
    const existing = await prisma.webhookEvent.findUnique({
      where: { eventId },
    })

    if (existing) {
      return Response.json({
        message: "Webhook already processed — skipped",
        alreadyProcessed: true,
      })
    }

    // Process the webhook
    if (type === "quota_reset") {
      // Reset all providers quota to 10
      await prisma.provider.updateMany({
        data: {
          monthlyQuota: 10,
          leadsReceived: 0,
        },
      })

      // Save event so duplicate calls are ignored
      await prisma.webhookEvent.create({
        data: { eventId, type },
      })

      // Notify dashboard
      const { notifyClients } = require("@/app/api/sse/route")
      notifyClients()

      return Response.json({
        message: "Quota reset successfully",
        alreadyProcessed: false,
      })
    }

    return Response.json(
      { error: "Unknown webhook type" },
      { status: 400 }
    )

  } catch (error) {
    console.error(error)
    return Response.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    )
  }
}