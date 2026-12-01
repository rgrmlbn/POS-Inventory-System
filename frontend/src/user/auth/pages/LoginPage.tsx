import { LoginForm } from "../components/LoginForm";
import { LoginIntro } from "../components/LoginIntro";

export function LoginPage() {
  return (
    <main className="grid min-h-screen w-full grid-cols-1 bg-surface lg:grid-cols-2">
      <LoginIntro />
      <LoginForm />
    </main>
  );
}
