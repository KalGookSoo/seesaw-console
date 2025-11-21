import { ThemeProvider } from "@/providers/theme"
import { ReduxProvider } from "@/providers/redux-provider"

import { ViewTransitions } from "@/lib/transition"

export const Providers: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return (
    <ReduxProvider>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <ViewTransitions>{children}</ViewTransitions>
      </ThemeProvider>
    </ReduxProvider>
  )
}
