import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
  Image,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
} from 'react-native-reanimated';

const {width, height} = Dimensions.get('window');
import bgImage from '../../assets/ic_arrow_Card_heng.png';
const cardsData = [
  {id: 1, content: '🂡'},
  {id: 2, content: '🂢'},
  {id: 3, content: '🂣'},
  {id: 4, content: '🂤'},
  {id: 5, content: '🂥'},
];

const CARD_WIDTH = 120;
const CARD_HEIGHT = 180;

export default function Card({
  card,
  index,
  selected,
  onSelect,
  shufflePhase,
  noAbsolute,
}) {
  // 随机初始位置和旋转角度
  const x = useSharedValue(Math.random() * 200 - 100);
  const y = useSharedValue(Math.random() * 200 - 100);
  const rotation = useSharedValue(Math.random() * 20 - 10);
  const flip = useSharedValue(false);

  // 洗牌动画阶段
  useEffect(() => {
    if (shufflePhase) {
      x.value = withTiming(Math.random() * 200 - 100, {duration: 300});
      y.value = withTiming(Math.random() * 200 - 100, {duration: 300});
      rotation.value = withTiming(Math.random() * 20 - 10, {duration: 300});
    } else {
      // 洗牌结束堆叠
      x.value = withSpring(0);
      y.value = withSpring(0);
      rotation.value = withSpring(Math.random() * 6 - 3);
    }
  }, [shufflePhase]);

  const animatedStyle = useAnimatedStyle(() => {
    const translateX = selected
      ? withSpring(width / 2 - CARD_WIDTH / 2)
      : x.value;
    const translateY = selected
      ? withSpring(height / 2 - CARD_HEIGHT / 2)
      : y.value;
    const rotateZ = rotation.value;
    const rotateY = flip.value ? 180 : 0;

    return {
      transform: [
        {translateX},
        {translateY},
        {rotateZ: `${rotateZ}deg`},
        {rotateY: `${rotateY}deg`},
      ],
      zIndex: selected ? 100 : index,
    };
  });

  const handlePress = () => {
    flip.value = !flip.value;
    onSelect(card.id);
  };

  return (
    <TouchableWithoutFeedback onPress={handlePress}>
      <Animated.View
        style={[
          styles.card,
          animatedStyle,
          noAbsolute ? {position: 'relative'} : {},
        ]}>
        <Image
          source={bgImage}
          style={{width: '100%', height: '100%'}}
          resizeMode="contain"></Image>
        {/* <Text style={styles.cardText}>{flip.value ? card.content : '🂠'}</Text> */}
      </Animated.View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#222',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backfaceVisibility: 'hidden',
  },
  cardText: {
    fontSize: 48,
  },
});
