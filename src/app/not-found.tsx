import { goldButton } from "@/components/gold-button";

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center px-6 text-center">
      <div>
        <h1 className="font-display text-6xl font-light">This page isn’t here</h1>
        <a href="/" className={`${goldButton()} mt-10`}>Go to the invitation</a>
      </div>
    </main>
  );
}
