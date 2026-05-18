const prisma = require("@/lib/prisma")
const { allocateLead } = require("@/lib/allocate")

export async function POST() {
  try {
    const services = await prisma.service.findMany()
    const results = []

    // Run leads sequentially to avoid transaction conflicts
    for (let i = 0; i < 10; i++) {
      const service = services[i % services.length]
      const phone = `test${Date.now()}${i}`

      try {
        const lead = await prisma.lead.create({
          data: {
            name: `Test User ${i + 1}`,
            phone,
            city: "Test City",
            serviceId: service.id,
            description: `Auto-generated test lead ${i + 1}`,
          },
        })

        await allocateLead(lead.id, lead.serviceId)
        results.push({ success: true, leadId: lead.id })
      } catch (err) {
        results.push({ success: false, error: err.message })
      }
    }

    return Response.json({
      message: "10 leads generated",
      results,
    })
  } catch (error) {
    console.error(error)
    return Response.json(
      { error: "Failed to generate leads" },
      { status: 500 }
    )
  }
}