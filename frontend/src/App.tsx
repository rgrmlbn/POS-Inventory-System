import './App.css'

import { AppRoutes } from "./router/Routes"
import { ThemeProvider } from "./shared/theme/context/ThemeProvider"
import { AuthStartupGate } from "./user/auth/components/AuthStartupGate"

function App() {
  return (
    <ThemeProvider>
      <AuthStartupGate>
        <AppRoutes />
      </AuthStartupGate>
    </ThemeProvider>
  )
}

export default App