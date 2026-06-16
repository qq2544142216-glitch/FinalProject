import {StatusBar} from 'expo-status-bar';
import React, {useEffect, useState} from 'react';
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

import {getUser} from '../../utils/storage';

export default function App(props) {
  const [user, setUser] = useState({});
  const [list, setList] = useState([]);
  const {push} = props.navigation;

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    let user = await getUser();
    if (!user) {
      props.navigation.replace('lrhome');
      return;
    }

    setUser(user);
  };

  const jumpDraw = (vip) => {
    push('InputQuestion',{
      vip:vip
    });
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

      <Image
        source={tlp}
        style={{height: 300, width: '100%', marginTop: 40}}
        resizeMode="contain"
      />
      <View style={{padding: 20, alignItems: 'center'}}>
        <Text style={{color: '#fff', fontSize: 15}}>
          Perhaps the answer you’re looking for is here.
        </Text>
        <Text style={{color: '#fff', fontSize: 15}}>
          With your questions in mind, click ‘Start’.
        </Text>
      </View>
      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        <TouchableOpacity
          style={{
            width: 100,
            height: 100,
            marginTop: 40,
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onPress={() => {
            jumpDraw(false);
          }}>
          <Image
            source={startbuttonbg}
            style={{
              height: '100%',
              width: '100%',
              position: 'absolute',
              left: 0,
              top: 0,
            }}
            resizeMode="contain"
          />

          <Text style={{color: '#000', fontSize: 15}}>Start</Text>
        </TouchableOpacity>

        {/* <TouchableOpacity
          style={{
            width: 120,
            height: 120,
            marginTop: 40,
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onPress={() => {
            jumpDraw(true);
          }}>
          <Image
            source={startbuttonbg}
            style={{
              height: '100%',
              width: '100%',
              position: 'absolute',
              left: 0,
              top: 0,
            }}
            resizeMode="contain"
          />

          <Text style={{color: '#000', fontSize: 15}}>Vip draw</Text>
        </TouchableOpacity> */}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#010619',
    flex: 1,
    alignItems: 'center',
  },
  button: {
    marginTop: 20,
    width: 200,
    backgroundColor: '#5465ffdd',
    textAlign: 'center',
    borderRadius: 30,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
