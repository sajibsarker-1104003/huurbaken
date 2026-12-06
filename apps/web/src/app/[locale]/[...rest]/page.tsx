import { notFound } from 'next/navigation';

// Any unknown path under /nl or /en renders the branded, translated 404.
export default function CatchAll() {
  notFound();
}
