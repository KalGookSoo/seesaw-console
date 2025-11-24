"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAppDispatch } from "@/store/hooks"
import { setSite } from "@/store/slices/site-slice"
import { FaPlus } from "react-icons/fa6"

import type { Site } from "@/types/site"

// Mock data for now
const MOCK_SITES: Site[] = [
  { id: "1", name: "Alpha Site" },
  { id: "2", name: "Beta Site" },
]

export default function SitesPage() {
  const router = useRouter()
  const dispatch = useAppDispatch()

  const [sites, setSites] = useState<Site[]>(MOCK_SITES)

  const handleSiteSelect = (site: Site) => {
    console.log("Selected site:", site.id)
    dispatch(setSite(site))
    // Navigate to dashboard or perform site selection logic
    // For now, redirect to the original destination
    router.push("/docs/basic-setup")
  }

  const handleAddSite = () => {
    console.log("Add site clicked")
    // Navigate to add site page or open modal
    // For now, just alert or log
  }

  return (
    <div className="bg-background animate-in fade-in flex min-h-screen flex-col items-center justify-center p-8 duration-500">
      <h1 className="text-foreground mb-12 text-3xl font-medium md:text-5xl">사이트를 선택하세요</h1>

      <div className="grid grid-cols-2 gap-8 md:grid-cols-3 lg:grid-cols-4">
        {sites.map((site) => (
          <div key={site.id} onClick={() => handleSiteSelect(site)} className="group flex cursor-pointer flex-col items-center gap-4">
            <div className="bg-muted group-hover:ring-primary relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-md transition-all duration-200 group-hover:ring-2 md:h-40 md:w-40">
              {/* Placeholder for site image/logo */}
              <div className="from-primary/20 to-secondary/20 absolute inset-0 bg-gradient-to-br" />
              <span className="text-foreground/80 z-10 text-5xl font-bold">{site.name.charAt(0)}</span>
            </div>
            <span className="text-muted-foreground group-hover:text-foreground text-lg transition-colors">{site.name}</span>
          </div>
        ))}

        {/* Add Site Button */}
        <div onClick={handleAddSite} className="group flex cursor-pointer flex-col items-center gap-4">
          <div className="group-hover:bg-muted group-hover:border-muted-foreground/50 flex h-32 w-32 items-center justify-center rounded-md border-2 border-transparent bg-transparent transition-all duration-200 md:h-40 md:w-40">
            <div className="bg-muted group-hover:bg-background rounded-full p-4 transition-colors">
              <FaPlus className="text-muted-foreground group-hover:text-foreground text-3xl transition-colors" />
            </div>
          </div>
          <span className="text-muted-foreground group-hover:text-foreground text-lg transition-colors">사이트 추가</span>
        </div>
      </div>

      <button className="border-muted-foreground/50 text-muted-foreground hover:border-foreground hover:text-foreground mt-16 border px-8 py-2 text-sm font-medium tracking-widest uppercase transition-colors">
        사이트 관리
      </button>
    </div>
  )
}
