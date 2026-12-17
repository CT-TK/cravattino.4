import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-guard";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  const ready = Boolean(process.env.ADMIN_PASSWORD_HASH) && (process.env.SESSION_SECRET || "").length >= 32;
  return (
    <main className="login">
      {ready ? (
        <LoginForm />
      ) : (
        <div className="box">
          <span className="wordmark">CRAVATTINO</span>
          <h1 style={{ fontFamily: "var(--body)", fontSize: "1.2rem", fontWeight: 600 }}>Set up the admin password</h1>
          <p>The admin panel is locked until a password is set. On your computer, in the project folder, run:</p>
          <p><code>npm run hash-password -- &quot;a long password you will remember&quot;</code></p>
          <p>Copy the two lines it prints (<code>ADMIN_PASSWORD_HASH</code> and <code>SESSION_SECRET</code>) into your hosting environment variables, then restart the site.</p>
        </div>
      )}
    </main>
  );
}
