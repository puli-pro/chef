import { KitchenFallback } from '@/components/fallback/kitchen-fallback';

/**
 * Dedicated route cached by public/sw.js so failed offline navigations
 * load the custom CHEF-OS No-Network 404 page instead of the browser's dinosaur screen.
 */
export default function OfflinePage() {
  return <KitchenFallback mode="offline" />;
}

