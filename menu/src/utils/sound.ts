import { Vibration } from 'react-native';

// MVP: vibration alert for new orders. Swap in real sound once new_order.mp3
// asset is added to Android res/raw and iOS bundle.
export const alertNewOrder = (): void => {
  Vibration.vibrate([0, 120, 80, 120]);
};
