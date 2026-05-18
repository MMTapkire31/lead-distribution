const prisma = require("@/lib/prisma")

export async function GET() {
  try {
    const providers = await prisma.provider.findMany({
      orderBy: { id: "asc" },
      include: {
        assignments: {
          include: {
            lead: {
              include: {
                service: true,
              },
            },
          },
          orderBy: {
            assignedAt: "desc",
          },
        },
      },
    })

    return Response.json({ providers })
  } catch (error) {
    console.error(error)
    return Response.json(
      { error: "Failed to fetch providers" },
      { status: 500 }
    )
  }
}