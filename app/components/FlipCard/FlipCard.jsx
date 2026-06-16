// FlipCard.js
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions,Image } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');
const CARD_WIDTH = 80;
const CARD_HEIGHT = 160;
import bgImage from "../../assets/ic_arrow_Card_heng.png";

export default function FlipCard({ frontContent, backContent }) {
  const [flipped, setFlipped] = useState(false);

  // 旋转角度
  const rotate = useSharedValue(0);
  // 缩放值
  const scale = useSharedValue(1);

  const flipCard = () => {
    // 翻转动画
    rotate.value = withSpring(flipped ? 0 : 180, { damping: 12, stiffness: 120 });
    scale.value = withSpring(flipped ? 1 : 1.2, { damping: 12, stiffness: 120 });
    setFlipped(!flipped);
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { rotateY: `${rotate.value}deg` },
        { scale: scale.value },
      ],
    };
  });

  const frontAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(rotate.value, [0, 90], [1, 0], 'clamp'),
    };
  });

  const backAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(rotate.value, [90, 180], [0, 1], 'clamp'),
      transform: [{ rotateY: '180deg' }], // 背面翻转修正
    };
  });

  useEffect(()=>{
    setTimeout(()=>{
      flipCard();
    },1000)
  },[])

  return (
    <Pressable onPress={flipCard}>
      <View style={[styles.card,styles.back]}> {backContent}</View>
      {/* <Animated.View style={[styles.card, animatedStyle]}>
        <Animated.View style={[styles.face, frontAnimatedStyle]}>
          <Image source={bgImage} style={{width:"100%",height:"100%"}} resizeMode='contain'></Image>
        </Animated.View>
        <Animated.View style={[styles.face, styles.back, backAnimatedStyle]}>
          <Text style={styles.text}>{backContent}</Text>
        </Animated.View>
      </Animated.View> */}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    // backfaceVisibility: 'hidden',
  },
  face: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  back: {
    backgroundColor: '#f39c12',
    borderRadius: 12,
  },
  text: {
    fontSize: 32,
    fontWeight: 'bold',
  },
});
