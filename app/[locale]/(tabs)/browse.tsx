import { BrowseCarsScreen } from '@/src/features/browse/BrowseCarsScreen';

/** Browse lives inside Tabs so switches stay instant and keep tab state. */
export default function BrowseTab() {
  return <BrowseCarsScreen pathSegment="browse" />;
}
