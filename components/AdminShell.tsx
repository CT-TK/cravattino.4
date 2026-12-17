import { logoutAction } from "@/app/admin/actions";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/lookbook", label: "Lookbook" },
  { href: "/admin/homepage", label: "Homepage" },
  { href: "/admin/quotes", label: "Quotation requests" },
  { href: "/admin/subscribers", label: "WhatsApp subscribers" },
  { href: "/admin/settings", label: "Settings" }
];

export default function AdminShell({ current, children }: { current: string; children: React.ReactNode }) {
  return (
    <div className="admin">
      <aside className="on-dark">
        <a className="wordmark" href="/admin">CRAVATTINO</a>
        <nav aria-label="Admin">
          <ul>
            {links.map((l) => <li key={l.href}><a href={l.href} aria-current={current === l.href ? "page" : undefined}>{l.label}</a></li>)}
            <li><a href="/en" target="_blank" rel="noopener">View website</a></li>
            <li>
              <form action={logoutAction}><button type="submit">Sign out</button></form>
            </li>
          </ul>
        </nav>
      </aside>
      <main id="main" className="content">{children}</main>
    </div>
  );
}
