const prisma = require("@/lib/prisma")
const { allocateLead } = require("@/lib/allocate")

export async function POST(request) {
  try {
    const body = await request.json()
    const { name, phone, city, serviceId, description } = body

    if (!name || !phone || !city || !serviceId || !description) {
      return Response.json(
        { error: "All fields are required" },
        { status: 400 }
      )
    }

    const lead = await prisma.lead.create({
      data: {
        name,
        phone,
        city,
        serviceId: parseInt(serviceId),
        description,
      },
    })

    await allocateLead(lead.id, lead.serviceId)

    return Response.json(
      { message: "Lead submitted successfully", leadId: lead.id },
      { status: 201 }
    )

  } catch (error) {
    if (error.code === "P2002") {
      return Response.json(
        { error: "You have already submitted a request for this service" },
        { status: 409 }
      )
    }

    console.error(error)
    return Response.json(
      { error: "Something went wrong" },
      { status: 500 }
    )
  }
}