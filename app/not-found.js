import Link from "next/link";
import Lost from "../components/Lost";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="page">
      <h1 className="page-title">Oops! Nothing here</h1>
      <Lost />
      <Link href="/" className="big-button">Go home</Link>
    </main>
  );
}
