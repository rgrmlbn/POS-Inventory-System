import './App.css'

import { AppRoutes } from "./router/Routes"
import { ThemeProvider } from "./shared/theme/context/ThemeProvider"
import { AuthStartupGate } from "./user/auth/components/AuthStartupGate"
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

function App() {
  return (
    <ThemeProvider>
      <AuthStartupGate>
        <AppRoutes />
        <ReactQueryDevtools initialIsOpen={false} />
      </AuthStartupGate>
    </ThemeProvider>
  )
}

export default App