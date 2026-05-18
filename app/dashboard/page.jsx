"use client"
import { useState, useEffect } from "react"

export default function Dashboard() {
  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(null)

  async function fetchProviders() {
    const res = await fetch("/api/providers")
    const data = await res.json()
    setProviders(data.providers)
    setLoading(false)
    setLastUpdated(new Date().toLocaleTimeString())
  }

  useEffect(() => {
    // Initial fetch
    fetchProviders()

    // Connect to SSE
    const eventSource = new EventSource("/api/sse")

    eventSource.onmessage = (e) => {
      if (e.data === "update") {
        fetchProviders()
      }
    }

    eventSource.onerror = () => {
      eventSource.close()
    }

    // Cleanup on unmount
    return () => {
      eventSource.close()
    }
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500 text-lg">Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Provider Dashboard
        </h1>
        <div className="text-sm text-gray-400">
          Last updated: {lastUpdated}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {providers.map((provider) => (
          <div
            key={provider.id}
            className="bg-white rounded-xl shadow-md p-6"
          >
            {/* Provider Header */}
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">
                {provider.name}
              </h2>
              <span
                className={`text-sm font-medium px-3 py-1 rounded-full ${
                  provider.monthlyQuota === 0
                    ? "bg-red-100 text-red-600"
                    : "bg-green-100 text-green-600"
                }`}
              >
                {provider.monthlyQuota === 0 ? "Quota Full" : "Active"}
              </span>
            </div>

            {/* Stats */}
            <div className="flex gap-4 mb-4">
              <div className="bg-blue-50 rounded-lg p-3 flex-1 text-center">
                <p className="text-sm text-blue-600 font-medium">
                  Remaining Quota
                </p>
                <p className="text-2xl font-bold text-blue-700">
                  {provider.monthlyQuota}
                </p>
              </div>
              <div className="bg-purple-50 rounded-lg p-3 flex-1 text-center">
                <p className="text-sm text-purple-600 font-medium">
                  Leads Received
                </p>
                <p className="text-2xl font-bold text-purple-700">
                  {provider.leadsReceived}
                </p>
              </div>
            </div>

            {/* Assigned Leads */}
            <div>
              <h3 className="text-sm font-semibold text-gray-600 mb-2">
                Assigned Leads
              </h3>
              {provider.assignments.length === 0 ? (
                <p className="text-sm text-gray-400 italic">
                  No leads assigned yet
                </p>
              ) : (
                <div className="space-y-2">
                  {provider.assignments.map((a) => (
                    <div
                      key={a.id}
                      className="bg-gray-50 rounded-lg p-3 border border-gray-100"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-800">
                          {a.lead.name}
                        </span>
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                          {a.lead.service.name}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        📞 {a.lead.phone} &nbsp;|&nbsp; 📍 {a.lead.city}
                      </div>
                      <div className="text-xs text-gray-400 mt-1 truncate">
                        {a.lead.description}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}