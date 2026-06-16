import {StatusBar} from 'expo-status-bar';
import React, {useCallback, useEffect, useState} from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  Dimensions,
  processColor,
  TouchableOpacity,
} from 'react-native';
import {ScrollView, Swipeable, TextInput} from 'react-native-gesture-handler';
const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;
import Ionicons from 'react-native-vector-icons/Ionicons';
import tlp from '../../assets/tlp.png';
import startbuttonbg from '../../assets/startbuttonbg.png';
import * as api from '../../api/api';
import Card from '../../components/Card/Card';
import FlipCard from '../../components/FlipCard/FlipCard';

import {getUser} from '../../utils/storage';
import {useFocusEffect} from '@react-navigation/native';

export default function Draw(props) {
  const [user, setUser] = useState({});
  const [list, setList] = useState([]);
  const [moodList, setMoodList] = useState([
    {
      title: 'happy',
      img: '😄',
    },
    {
      title: 'frustrated',
      img: '🙍',
    },
    {
      title: 'frustrated',
      img: '💔',
    },
    {
      title: 'quiet',
      img: '😐',
    },
  ]);
  useEffect(() => {
    init();
  }, []);

  useFocusEffect(
    useCallback(() => {
      init();
      return () => {
        console.log('页面离开了');
      };
    }, []),
  );

  const init = async () => {
    let user = await getUser();
    if (!user) {
      props.navigation.replace('lrhome');
      return;
    }
    let res = await api.queryDiary();

    setUser(user);
    setList(res.list);
  };

  return (
    <View style={styles.container}>
      <StatusBar
        animated={false} //指定状态栏的变化是否应以动画形式呈现。目前支持这几种样式：backgroundColor, barStyle和hidden
        hidden={false} //是否隐藏状态栏。
        // color='rgba(255,255,255,255)'
        networkActivityIndicatorVisible={false} //仅作用于ios。是否显示正在使用网络。
        showHideTransition={'fade'} //仅作用于ios。显示或隐藏状态栏时所使用的动画效果（’fade’, ‘slide’）。
        backgroundColor="rgba(255,255,255,0)" // {'transparent'} //状态栏的背景色
        translucent={true} //指定状态栏是否透明。设置为true时，应用会在状态栏之下绘制（即所谓“沉浸式”——被状态栏遮住一部分）。常和带有半透明背景色的状态栏搭配使用。
        barStyle={'light-content'} // enum('default', 'light-content', 'dark-content')
      />

      <ScrollView style={{width: '100%', flex: 1}}>
        {list.map((item, index) => (
          <View
            style={{
              backgroundColor: '#ffff00',
              margin: 10,
              padding: 10,
              borderRadius: 10,
            }}>
            <Text style={{color: '#000'}}>{item.content}</Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: 10,
              }}>
              <Text style={{color: '#000'}}>
                {moodList.find(item => item.title === item.title)?.img}
              </Text>
              <Text style={{flex: 1, marginLeft: 5}}>{item.likeCount}</Text>
              <Text style={{color: '#888'}}>{item.createdAt}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#222',
    alignItems: 'center',
  },
});
