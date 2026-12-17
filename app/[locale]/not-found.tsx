import { en } from "@/lib/i18n/en";

export default function NotFound() {
  return (
    <div className="wrap empty">
      <h1>{en.notFound.title}</h1>
      <p>{en.notFound.text}</p>
      <a className="btn" href="/">{en.notFound.back}</a>
    </div>
  );
}
