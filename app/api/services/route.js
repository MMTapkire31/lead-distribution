const prisma = require("@/lib/prisma")

export async function GET() {
  try {
    const services = await prisma.service.findMany({
      orderBy: { id: "asc" }
    })
    return Response.json({ services })
  } catch (error) {
    return Response.json(
      { error: "Failed to fetch services" },
      { status: 500 }
    )
  }
}