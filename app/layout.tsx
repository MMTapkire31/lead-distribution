import type { Metadata } from "next"
import "./globals.css"
import Navbar from "./components/Navbar"

export const metadata: Metadata = {
  title: "Prowider - Lead Distribution",
  description: "Mini lead distribution system",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, background: "#f8f9fb" }}>
        <Navbar />
        {children}
      </body>
    </html>
  )
}