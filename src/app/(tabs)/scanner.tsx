import { PlaceholderScreen } from '@/components/placeholder-screen';
import { colors } from '@/lib/theme';

export default function Scanner() {
  return (
    <PlaceholderScreen
      title="Scan Quest QR Code"
      subtitle="Ask Staff to Show You Their Quest QR Card"
      icon="📷"
      note="Scanning a location's QR card to complete a community quest arrives with the QR milestone."
      heroColor={colors.teal800}
    />
  );
}
