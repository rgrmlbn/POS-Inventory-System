import './App.css'

import { AppRoutes } from "./router/Routes"
import { ThemeToggle } from "./shared/theme/button/ThemeToggle"
import { ThemeProvider } from "./shared/theme/context/ThemeProvider"
import { AuthStartupGate } from "./user/auth/components/AuthStartupGate"

function App() {
  return (
    <ThemeProvider>
      <ThemeToggle />
      <AuthStartupGate>
        <AppRoutes />
      </AuthStartupGate>
    </ThemeProvider>
  )
}

export default App