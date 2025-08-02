import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { BackHandler } from 'react-native';

type BackButtonHandlerProps = {
  link: string;
};

export default function BackNavigationHadler({ link }: BackButtonHandlerProps) {
  const router = useRouter();

  useEffect(() => {
    const onBackPress = () => {
      router.replace(link as any);
      return true; // prevent default back action
    };

    const backHandlerSubscription = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress
    );

    return () => backHandlerSubscription.remove();
  }, [router, link]);

  return null; // no UI
}
