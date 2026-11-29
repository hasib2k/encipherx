import { SimplePage } from "@/components/pages/Simple";
export default function NotFound() {
  return (
    <SimplePage title="This page doesn't exist.">
      <p>The link may be old or mistyped.</p>
      <a href="/" className="text-accent">Go to the home page</a>
    </SimplePage>
  );
}
