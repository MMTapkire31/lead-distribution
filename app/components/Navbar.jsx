"use client"
import Link from "next/link"

export default function Navbar() {
  return (
    <nav style={{
      background: "#ffffff",
      borderBottom: "1px solid #e2e8f0",
      padding: "0 2rem",
      height: "56px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      position: "sticky",
      top: 0,
      zIndex: 100,
    }}>
      {/* Logo */}
      <span style={{
        fontSize: "16px",
        fontWeight: "600",
        color: "#2563eb",
      }}>
        Prowider
      </span>

      {/* Links */}
      <div style={{ display: "flex", gap: "8px" }}>
        {[
          { href: "/request-service", label: "Request Service" },
          { href: "/dashboard", label: "Dashboard" },
          { href: "/test-tools", label: "Test Tools" },
        ].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            style={{
              padding: "6px 14px",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "500",
              color: "#374151",
              textDecoration: "none",
              transition: "background 0.15s",
            }}
            onMouseEnter={e => e.target.style.background = "#f1f5f9"}
            onMouseLeave={e => e.target.style.background = "transparent"}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  )
}