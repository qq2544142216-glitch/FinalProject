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
  TextInput,
} from 'react-native';
import {ScrollView} from 'react-native-gesture-handler';
const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;
import Ionicons from 'react-native-vector-icons/Ionicons';
import tlp from '../../assets/tlp.png';
import startbuttonbg from '../../assets/startbuttonbg.png';
import * as api from '../../api/api';
import Card from '../../components/Card/Card';
import FlipCard from '../../components/FlipCard/FlipCard';
import {Portal, Provider, Modal} from 'react-native-paper';

import {getUser} from '../../utils/storage';
import Toast from 'react-native-toast-message';

export default function Draw(props) {
  const [user, setUser] = useState({});
  const [question, setQuestion] = useState('');
  const [userType, setUserType] = useState(0);
  const [waiting, setWaiting] = useState(false);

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

    let status = await api.userStatus({});
    setUserType(status.userType);
  };

  const submit = async () => {
    if (waiting) {
      return;
    }
    let emotionState = '';
    if (userType > 0) {
      // vip
      setWaiting(true);
      let content = await api.aiMotion(question);
      setWaiting(false);
      emotionState = content;
    }
    props.navigation.push('Draw', {
      vip: userType > 0,
      emotionState: emotionState,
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
      <Text style={{color: '#fff', marginTop: 20}}>
        {waiting?'Waiting for AI to analyze the issue...':''}
      </Text>
      <Text style={{color: '#fff', marginTop: 20}}>
        {userType > 0
          ? 'You are  vip user, Please input question and submit '
          : 'You are not vip user, Please input question and submit'}
      </Text>
      <View style={{padding: 10, width: '100%'}}>
        <TextInput
          style={{
            height: 100,
            backgroundColor: '#fff',
            margin: 10,
            padding: 10,
            borderRadius: 10,
          }}
          placeholder="please input question"
          value={question}
          numberOfLines={5}
          onChangeText={v => {
            setQuestion(v);
          }}></TextInput>
      </View>

      <TouchableOpacity
        onPress={() => {
          submit();
        }}>
        <View style={styles.button}>
          <Text style={{fontSize: 17, color: '#000000'}}>Submit</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#222',
    alignItems: 'center',
  },
  button: {
    marginTop: 20,
    width: 300,
    backgroundColor: '#ffff00',
    textAlign: 'center',
    borderRadius: 10,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    marginTop: 20,
    width: 300,
    backgroundColor: '#fff',
    textAlign: 'center',
    borderRadius: 10,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vipDrawButton: {
    marginTop: 20,
    width: 300,
    backgroundColor: '#000',
    textAlign: 'center',
    borderRadius: 10,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
