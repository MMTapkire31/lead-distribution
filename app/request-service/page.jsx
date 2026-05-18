"use client"
import { useState, useEffect } from "react"

export default function RequestService() {
  const [services, setServices] = useState([])
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    city: "",
    serviceId: "",
    description: "",
  })
  const [message, setMessage] = useState(null)
  const [isError, setIsError] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch("/api/services")
      .then((res) => res.json())
      .then((data) => setServices(data.services))
  }, [])

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    })

    const data = await res.json()
    setLoading(false)

    if (res.ok) {
      setIsError(false)
      setMessage("Your request has been submitted successfully!")
      setFormData({ name: "", phone: "", city: "", serviceId: "", description: "" })
    } else {
      setIsError(true)
      setMessage(data.error)
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f8f9fb",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem 1rem",
      fontFamily: "Inter, sans-serif"
    }}>
      <div style={{
        background: "#ffffff",
        borderRadius: "16px",
        border: "0.5px solid #e2e8f0",
        padding: "2.5rem",
        width: "100%",
        maxWidth: "480px",
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)"
      }}>
        {/* Header */}
        <div style={{ marginBottom: "2rem" }}>
          <div style={{
            width: "40px", height: "40px",
            background: "#eff6ff",
            borderRadius: "10px",
            display: "flex", alignItems: "center", justifyContent: "center",
            marginBottom: "1rem"
          }}>
            <svg width="20" height="20" fill="none" stroke="#2563eb" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
            </svg>
          </div>
          <h1 style={{ fontSize: "22px", fontWeight: "600", color: "#0f172a", margin: "0 0 4px" }}>
            Request a Service
          </h1>
          <p style={{ fontSize: "14px", color: "#64748b", margin: 0 }}>
            Fill in your details and we'll connect you with the right providers.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Name */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label style={{ display: "block", fontSize: "13px", fontWeight: "500", color: "#374151", marginBottom: "6px" }}>
              Full Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter your full name"
              style={{
                width: "100%", padding: "10px 14px",
                border: "1px solid #d1d5db", borderRadius: "8px",
                fontSize: "14px", color: "#111827",
                outline: "none", boxSizing: "border-box",
                background: "#fff"
              }}
            />
          </div>

          {/* Phone */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label style={{ display: "block", fontSize: "13px", fontWeight: "500", color: "#374151", marginBottom: "6px" }}>
              Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              placeholder="Enter your phone number"
              style={{
                width: "100%", padding: "10px 14px",
                border: "1px solid #d1d5db", borderRadius: "8px",
                fontSize: "14px", color: "#111827",
                outline: "none", boxSizing: "border-box",
                background: "#fff"
              }}
            />
          </div>

          {/* City */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label style={{ display: "block", fontSize: "13px", fontWeight: "500", color: "#374151", marginBottom: "6px" }}>
              City
            </label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              required
              placeholder="Enter your city"
              style={{
                width: "100%", padding: "10px 14px",
                border: "1px solid #d1d5db", borderRadius: "8px",
                fontSize: "14px", color: "#111827",
                outline: "none", boxSizing: "border-box",
                background: "#fff"
              }}
            />
          </div>

          {/* Service Type */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label style={{ display: "block", fontSize: "13px", fontWeight: "500", color: "#374151", marginBottom: "6px" }}>
              Service Type
            </label>
            <select
              name="serviceId"
              value={formData.serviceId}
              onChange={handleChange}
              required
              style={{
                width: "100%", padding: "10px 14px",
                border: "1px solid #d1d5db", borderRadius: "8px",
                fontSize: "14px", color: formData.serviceId ? "#111827" : "#9ca3af",
                outline: "none", boxSizing: "border-box",
                background: "#fff", appearance: "none",
                cursor: "pointer"
              }}
            >
              <option value="">Select a service</option>
              {services.map((s) => (
                <option key={s.id} value={s.id} style={{ color: "#111827" }}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div style={{ marginBottom: "1.75rem" }}>
            <label style={{ display: "block", fontSize: "13px", fontWeight: "500", color: "#374151", marginBottom: "6px" }}>
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={3}
              placeholder="Describe your requirement in detail"
              style={{
                width: "100%", padding: "10px 14px",
                border: "1px solid #d1d5db", borderRadius: "8px",
                fontSize: "14px", color: "#111827",
                outline: "none", boxSizing: "border-box",
                background: "#fff", resize: "vertical",
                fontFamily: "inherit"
              }}
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%", padding: "11px",
              background: loading ? "#93c5fd" : "#2563eb",
              color: "#fff", border: "none",
              borderRadius: "8px", fontSize: "14px",
              fontWeight: "500", cursor: loading ? "not-allowed" : "pointer",
              transition: "background 0.2s"
            }}
          >
            {loading ? "Submitting..." : "Submit Request"}
          </button>
        </form>

        {/* Message */}
        {message && (
          <div style={{
            marginTop: "1rem", padding: "12px 14px",
            borderRadius: "8px", fontSize: "14px", fontWeight: "500",
            background: isError ? "#fef2f2" : "#f0fdf4",
            color: isError ? "#b91c1c" : "#15803d",
            border: `1px solid ${isError ? "#fecaca" : "#bbf7d0"}`
          }}>
            {message}
          </div>
        )}
      </div>
    </div>
  )
}