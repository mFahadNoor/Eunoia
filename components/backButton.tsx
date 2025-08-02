import { router } from 'expo-router';
import { Image, Pressable, StyleSheet, View } from 'react-native';

export default function BackButton({ to }: { to?: string }) {
  const handleBack = () => {
    if (to) {
      router.replace(to as any); 
    } else {
      router.back();
    }
  };

  return (
    <View style={styles.container}>
      <Pressable style={{ padding: 10 }} onPress={handleBack}>
        <Image
          source={{
            uri: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Eo_circle_grey_white_arrow-left.svg/2048px-Eo_circle_grey_white_arrow-left.svg.png',
          }}
          style={{ width: 30, height: 30 }}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignSelf: 'flex-start' },
});
