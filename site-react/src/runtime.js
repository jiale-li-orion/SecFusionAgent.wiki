import { useEffect, useState } from "react"

let runtimePromise = null
let projectStatusPromise = null

function runtimeSrc() {
  return window.location.pathname.includes("/next/")
    ? "../data/data-plane-runtime.js"
    : "data/data-plane-runtime.js"
}

function projectStatusSrc() {
  return window.location.pathname.includes("/next/")
    ? "../project-status.json"
    : "project-status.json"
}

function loadProjectStatus() {
  if (projectStatusPromise) return projectStatusPromise
  projectStatusPromise = fetch(projectStatusSrc(), { cache: "no-store" }).then((response) => {
    if (!response.ok) throw new Error(`project status HTTP ${response.status}`)
    return response.json()
  })
  return projectStatusPromise
}

export function useProjectStatus() {
  const [status, setStatus] = useState(null)
  useEffect(() => {
    let active = true
    loadProjectStatus()
      .then((value) => {
        if (active) setStatus(value)
      })
      .catch(() => {
        if (active) setStatus(null)
      })
    return () => {
      active = false
    }
  }, [])
  return status
}

function loadRuntime() {
  if (window.DATA_PLANE_RUNTIME) return Promise.resolve(window.DATA_PLANE_RUNTIME)
  if (runtimePromise) return runtimePromise

  runtimePromise = new Promise((resolve, reject) => {
    const existing = document.querySelector("script[data-secfusion-runtime]")
    const done = () => {
      if (window.DATA_PLANE_RUNTIME) resolve(window.DATA_PLANE_RUNTIME)
      else reject(new Error("data-plane runtime loaded without payload"))
    }

    if (existing) {
      existing.addEventListener("load", done, { once: true })
      existing.addEventListener("error", reject, { once: true })
      return
    }

    const script = document.createElement("script")
    script.src = runtimeSrc()
    script.async = true
    script.dataset.secfusionRuntime = "true"
    script.addEventListener("load", done, { once: true })
    script.addEventListener("error", reject, { once: true })
    document.head.appendChild(script)
  })

  return runtimePromise
}

export function useDataPlaneRuntime() {
  const [runtime, setRuntime] = useState(() => window.DATA_PLANE_RUNTIME || null)

  useEffect(() => {
    let active = true
    loadRuntime()
      .then((value) => {
        if (active) setRuntime(value)
      })
      .catch(() => {
        if (active) setRuntime(null)
      })
    return () => {
      active = false
    }
  }, [])

  return runtime
}

export function formatPercent(value, digits = 1) {
  return value == null ? "—" : (Number(value) * 100).toFixed(digits) + "%"
}

export function formatDuration(value) {
  if (value == null) return "—"
  const seconds = Number(value)
  if (seconds >= 3600) return (seconds / 3600).toFixed(2) + "h"
  if (seconds >= 60) return (seconds / 60).toFixed(1) + "m"
  return seconds.toFixed(1) + "s"
}

export function formatBytes(value) {
  const bytes = Number(value || 0)
  if (bytes >= 1073741824) return (bytes / 1073741824).toFixed(2) + " GiB"
  if (bytes >= 1048576) return (bytes / 1048576).toFixed(2) + " MiB"
  if (bytes >= 1024) return (bytes / 1024).toFixed(1) + " KiB"
  return bytes + " B"
}
