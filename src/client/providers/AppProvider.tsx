"use client"

import { MantineProvider } from "@mantine/core"
import { QueryClientProvider } from "@tanstack/react-query"
import type { ReactNode } from "react"
import { queryClient } from "@/client/http/query.client"
import { appTheme } from "./theme"

interface IAppProviders {
  children: ReactNode
}

export default function AppProvider({ children }: IAppProviders) {
  return (
    <QueryClientProvider client={queryClient}>
      <MantineProvider theme={appTheme} defaultColorScheme="light">
        {children}
      </MantineProvider>
    </QueryClientProvider>
  )
}
