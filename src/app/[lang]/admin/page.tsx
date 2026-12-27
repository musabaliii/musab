import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default function HiddenAdminPlaceholder() {
  // Old predictable /admin path is intentionally hidden
  notFound();
}
