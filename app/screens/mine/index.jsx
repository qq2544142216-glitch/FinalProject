import {StatusBar} from 'expo-status-bar';
import React, {useCallback, useEffect, useState} from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  Dimensions,
  Button,
  TouchableOpacity,
} from 'react-native';
import {TextInput} from 'react-native-gesture-handler';
const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;
import Ionicons from 'react-native-vector-icons/Ionicons';
import vip from '../../assets/wan_my_vip.png';

import * as storage from '../../utils/storage';
import {jumpLogin} from '../../utils/utils';
import {useFocusEffect} from '@react-navigation/native';
import * as api from '../../api/api';

export default function App(props) {
  const {push} = props.navigation;
  const [user, setUser] = useState({});
  const [userStatus, setUserStatus] = useState(null);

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
    if (await jumpLogin(push)) {
      return;
    }
    let res = await storage.getUser();
    setUser(res);
    let status = await api.userStatus({});
    setUserStatus(status);
  };
  return (
    <View style={styles.container}>
      <StatusBar
        animated={false}
        hidden={false}
        networkActivityIndicatorVisible={false}
        showHideTransition={'fade'}
        backgroundColor="rgba(255,255,255,0)"
        translucent={true}
        barStyle={'light-content'} // enum('default', 'light-content', 'dark-content')
      />

      <View
        style={{
          marginBottom: 20,
          padding: 10,
          backgroundColor: '#000',
          margin: 10,
        }}>
        <Text style={{textAlign: 'left', color: '#fff', fontSize: 15}}>
          email: {user.email}
        </Text>
        <Text
          style={{
            textAlign: 'left',
            color: '#fff',
            fontSize: 15,
            marginTop: 20,
          }}>
          Username: {user.name}
        </Text>
      </View>

      <View
        style={{
          justifyContent: 'end',
          alignItems: 'center',
          flexDirection: 'row',
          paddingRight: 50,
        }}>
        <TouchableOpacity
          style={{alignItems: 'center', flexDirection: 'row'}}
          onPress={() => {
            push('Vip');
          }}>
          <Image
            source={vip}
            style={{width: 40, height: 50}}
            resizeMode="contain"></Image>
          {userStatus && (
            <Text
              style={{
                fontSize: 15,
                color: '#fff',
                fontStyle: 'italic',
                marginLeft: 5,
              }}>
              {userStatus.userType} Level
            </Text>
          )}
          <Text
            style={{
              fontSize: 15,
              color: '#000',
              marginLeft: 10,
              backgroundColor: '#ffff76',
              padding: 10,
              borderRadius: 10,
            }}>
            Upgrade
          </Text>
        </TouchableOpacity>
      </View>

      <View style={{justifyContent: 'center', alignItems: 'center'}}>
        <TouchableOpacity
          onPress={() => {
            storage.clear();
            push('home');
          }}>
          <View style={styles.signInButton}>
            <Text style={{fontSize: 17, color: '#000', fontWeight: 'bold'}}>
              退出
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#000',
    flex: 1,
  },
  orderItem: {
    flex: 1,
    textAlign: 'center',
    paddingVertical: 10,
  },
  orderItem2: {
    textAlign: 'center',
    flex: 2,
    paddingVertical: 10,
  },
  textItem: {
    textAlign: 'center',
  },
  serviceItem: {
    paddingVertical: 10,
  },
  signUpButton: {
    marginTop: 150,
    width: 300,
    backgroundColor: '#277CF9dd',
    textAlign: 'center',
    borderRadius: 30,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInButton: {
    marginTop: 20,
    width: 300,
    backgroundColor: '#ffff00',
    textAlign: 'center',
    borderRadius: 30,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
