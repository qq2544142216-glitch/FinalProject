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
import * as api from '../../api/api';

import {getUser} from '../../utils/storage';
import {useFocusEffect} from '@react-navigation/native';

export default function Draw(props) {
  const [user, setUser] = useState({});
  const [list, setList] = useState([]);

  const [selectedCard, setSelectedCard] = useState(null);
  const [resultCards, setResultCards] = useState([]);

  const [shuffle, setShuffle] = useState(true);

  // 模拟洗牌动画 1 秒后结束
  useEffect(() => {
    const timer = setTimeout(() => setShuffle(false), 1000);
    return () => clearTimeout(timer);
  }, []);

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
    let res = await api.queryPosts();
    setList(res.list);
  };

  const like = async item => {
    let res = await api.likePosts(item.id);
    init();
  };

  return (
    <View style={styles.container}>
      <StatusBar
        animated={false}
        hidden={false}
        // color='rgba(255,255,255,255)'
        networkActivityIndicatorVisible={false}
        showHideTransition={'fade'}
        backgroundColor="rgba(255,255,255,0)"
        translucent={true}
        barStyle={'light-content'}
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
              <TouchableOpacity
                onPress={() => {
                  like(item);
                }}>
                <Ionicons name={'heart'} size={20} color={'gray'} />
              </TouchableOpacity>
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
