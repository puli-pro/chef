import { KitchenFallback } from '@/components/fallback/kitchen-fallback';

/**
 * Next.js App Router 404 Page Not Found.
 */
export default function NotFound() {
  return <KitchenFallback mode="not_found" />;
}

