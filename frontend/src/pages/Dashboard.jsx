import React, { useEffect, useState } from 'react'
import { getMe, logout } from '../api'
import { useNavigate } from 'react-router-dom'
import useActivityLogout from '../hooks/useActivityLogout'

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const nav = useNavigate()

  async function doLogout() {
    try { await logout() } catch (e) {}
    nav('/signin')
  }

  useActivityLogout(() => {
    doLogout()
  })

  useEffect(() => {
    getMe().then(r => setUser(r.data)).catch(() => nav('/signin'))
  }, [])

  if (!user) return <div>Loading...</div>

  return (
    <div>
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Hi, {user.name || user.email}</h2>
        <button onClick={doLogout} className="px-3 py-2 border rounded">Sign out</button>
      </div>

      <div className="mt-6">
        <p className="text-sm text-gray-600">This is a protected area. After 5 minutes of keyboard/mouse inactivity you'll be returned to sign in.</p>
      </div>
    </div>
  )
}
