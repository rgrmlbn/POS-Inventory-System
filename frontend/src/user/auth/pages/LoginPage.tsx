import { LoginForm } from "../components/LoginForm";

export function LoginPage() {
  return (
    <main >
      <section aria-labelledby="login-title">

        <div >
          <h1 id="login-title">Welcome back</h1>
        </div>

        <LoginForm />

      </section>
    </main>
  );
}
