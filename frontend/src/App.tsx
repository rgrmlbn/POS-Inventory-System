import './App.css'

import { AppRoutes } from "./router/Routes"
import { ThemeToggle } from "./shared/components/ThemeToggle"
import { ThemeProvider } from "./shared/components/ThemeProvider"

function App() {
  return (
    <ThemeProvider>
      <ThemeToggle />
      <AppRoutes />
    </ThemeProvider>
  )
}

export default App