import { getProperties } from '@/lib/api'
import PropertyDashboard from '@/components/PropertyDashboard'

export default async function Home() {
  const properties = await getProperties()

  return (
    <main className="h-screen bg-slate-950 overflow-hidden">
      <PropertyDashboard initialProperties={properties} />
    </main>
  )
}
