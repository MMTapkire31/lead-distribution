"use client"
import { useState } from "react"

export default function TestTools() {
  const [log, setLog] = useState([])
  const [loading, setLoading] = useState(false)

  function addLog(message, isError = false) {
    setLog((prev) => [
      { message, isError, time: new Date().toLocaleTimeString() },
      ...prev,
    ])
  }

  // Reset quota via webhook (single call)
  async function handleResetQuota() {
    setLoading(true)
    const eventId = `quota_reset_${Date.now()}`
    const res = await fetch("/api/webhook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId, type: "quota_reset" }),
    })
    const data = await res.json()
   addLog(`Reset quota: ${data.message || data.error}`)
    setLoading(false)
  }

  // Call webhook 5 times with same eventId (idempotency test)
  async function handleIdempotencyTest() {
    setLoading(true)
    const eventId = `idempotency_test_${Date.now()}`
    addLog(`Calling webhook 5 times with same eventId: ${eventId}`)

    for (let i = 1; i <= 5; i++) {
      const res = await fetch("/api/webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId, type: "quota_reset" }),
      })
      const data = await res.json()
      addLog(
        `Call ${i}: ${data.message} | Already processed: ${data.alreadyProcessed}`
      )
    }

    setLoading(false)
  }

  // Generate 10 leads simultaneously (concurrency test)
  async function handleGenerateLeads() {
    setLoading(true)
    addLog("Generating 10 leads simultaneously...")
    const res = await fetch("/api/test/generate-leads", {
      method: "POST",
    })
    const data = await res.json()
    const successful = data.results.filter((r) => r.success).length
    const failed = data.results.filter((r) => !r.success).length
    addLog(`Done: ${successful} succeeded, ${failed} failed`)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">
        Test Tools
      </h1>
      <p className="text-gray-500 mb-8">
        Webhook simulation and stress testing panel
      </p>

      {/* Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-2">
            Reset Provider Quota
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            Simulates a successful payment webhook. Resets all provider
            quotas to 10.
          </p>
          <button
            onClick={handleResetQuota}
            disabled={loading}
            className="w-full bg-green-600 text-white py-2 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
          >
            Reset Quota
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-2">
            Test Idempotency
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            Calls webhook 5 times with same eventId. Quota should reset
            only once.
          </p>
          <button
            onClick={handleIdempotencyTest}
            disabled={loading}
            className="w-full bg-yellow-500 text-white py-2 rounded-lg font-medium hover:bg-yellow-600 disabled:opacity-50"
          >
            Call Webhook 5x
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-2">
            Generate 10 Leads
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            Creates 10 leads simultaneously to test concurrency and
            allocation correctness.
          </p>
          <button
            onClick={handleGenerateLeads}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            Generate Leads
          </button>
        </div>
      </div>

      {/* Log */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-gray-800">Activity Log</h2>
          <button
            onClick={() => setLog([])}
            className="text-sm text-gray-400 hover:text-gray-600"
          >
            Clear
          </button>
        </div>
        {log.length === 0 ? (
          <p className="text-sm text-gray-400 italic">
            No activity yet. Use the buttons above.
          </p>
        ) : (
          <div className="space-y-2">
            {log.map((entry, i) => (
              <div
                key={i}
                className={`text-sm p-2 rounded-lg ${
                  entry.isError
                    ? "bg-red-50 text-red-700"
                    : "bg-gray-50 text-gray-700"
                }`}
              >
                <span className="text-gray-400 mr-2">{entry.time}</span>
                {entry.message}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}