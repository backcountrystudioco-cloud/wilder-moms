import { Outlet } from 'react-router-dom'

export default function AppLayoutWithoutFooter() {
  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
