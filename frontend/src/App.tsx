import './App.css'

import { AppRoutes } from "./router/Routes"
import { ThemeToggle } from "./shared/theme/button/ThemeToggle"
import { ThemeProvider } from "./shared/theme/context/ThemeProvider"

function App() {
  return (
    <ThemeProvider>
      <ThemeToggle />
      <AppRoutes />
    </ThemeProvider>
  )
}

export default App