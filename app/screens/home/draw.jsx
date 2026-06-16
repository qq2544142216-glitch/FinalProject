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
  const [list, setList] = useState([]);
  const [drawId, setDrawId] = useState(null);

  const [selectedCard, setSelectedCard] = useState(null);
  const [resultCards, setResultCards] = useState([]);
  const [visible, setVisible] = useState(false);
  const [explainVisible, setExplainVisible] = useState(false);
  const [explainContent, setExplainContent] = useState(null);
  const [noAbsolute, setNoAbsolute] = useState(false);

  const [emotionState, setEmotionState] = useState(
    props.route.params.emotionState,
  );
  console.log('props.navigation.params.vip;', props);
  const vip = props.route.params.vip;

  const [shuffle, setShuffle] = useState(true);

  // 模拟洗牌动画 1 秒后结束
  useEffect(() => {
    const timer = setTimeout(() => setShuffle(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleSelect = async id => {
    let res;
    console.log('vip===========', vip);
    if (!vip) {
      res = await api.draw({
        count: 3,
      });
    } else {
      if (!emotionState) {
        Toast.show({
          type: 'error',
          text1: 'Input emotion state',
        });
        return;
      }
      res = await api.weightedDraw({
        count: 3,
        emotionState: emotionState,
      });
    }
    setDrawId(res.drawId);
    setSelectedCard(id === selectedCard ? null : id);
    setResultCards(res.cards);
    setVisible(true);
  };

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    let user = await getUser();
    if (!user) {
      props.navigation.replace('lrhome');
      return;
    }
    let cards = await api.tarotCards();
    setUser(user);
    setList(cards);
    setTimeout(() => {
      setNoAbsolute(true);
    }, 3000);
  };

  const explain = async () => {
    setExplainVisible(true);
    setVisible(false);
    let question = resultCards.map(item => item.meaning).join(',');
    let content = await api.jiedu(question);
    console.log('explain content...', content);
    setExplainContent(content);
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

      <ScrollView style={{flex: 1, width: '100%', marginTop: 30}}>
        <View
          style={{
            width: '100%',
            flexDirection: 'row',
            flexWrap: 'wrap',
          }}>
          {list.map((card, index) => (
            <Card
              key={card.id}
              card={card}
              index={index}
              selected={selectedCard === card.id}
              onSelect={handleSelect}
              shufflePhase={shuffle}
              noAbsolute={noAbsolute}
            />
          ))}
        </View>
      </ScrollView>
      {vip && (
        <View style={{padding: 10, width: '100%'}}>
          <Text
            style={{
              height: 150,
              backgroundColor: '#fff',
              margin: 10,
              padding: 10,
              borderRadius: 10,
            }}
            numberOfLines={5}
            ellipsizeMode="tail">
            {emotionState}
          </Text>
          {/* <TextInput
            style={{
              height: 100,
              backgroundColor: '#fff',
              margin: 10,
              padding: 10,
              borderRadius: 10,
            }}
            placeholder="please input emotionState"
            value={emotionState}
            numberOfLines={5}
            onChangeText={v => {
              setEmotionState(v);
            }}></TextInput> */}
        </View>
      )}
      <View style={{padding: 20, alignItems: 'center'}}>
        <Text style={{color: '#fff', fontSize: 15}}>At this moment,</Text>
        <Text style={{color: '#fff', fontSize: 15}}>
          take a deep breath and intuitively
        </Text>
        <Text style={{color: '#fff', fontSize: 15}}>intuitively choose</Text>
      </View>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}>
        <View style={{alignItems: 'center'}}>
          <View style={{flexDirection: 'row', justifyContent: 'center'}}>
            {resultCards.map(item => {
              return (
                <View style={{width: 80, height: 160, margin: 10}}>
                  <FlipCard
                    frontContent={
                      <View
                        style={{alignItems: 'center', flex: 1, height: '100%'}}>
                        <Text style={{color: '#000', fontSize: 12}}>
                          {item.cardName}
                        </Text>
                        <Text
                          style={{
                            color: '#fff',
                            fontSize: 12,
                            textAlign: 'center',
                            backgroundColor: '#000',
                            padding: 10,
                            flex: 1,
                          }}>
                          {item.meaning}
                        </Text>
                        <Text style={{color: '#000', fontSize: 12}}>
                          {item.position}
                        </Text>
                      </View>
                    }
                    backContent={
                      <View
                        style={{alignItems: 'center', flex: 1, height: '100%'}}>
                        <Text style={{color: '#000', fontSize: 12}}>
                          {item.cardName}
                        </Text>
                        <Text
                          style={{
                            color: '#fff',
                            fontSize: 12,
                            textAlign: 'center',
                            backgroundColor: '#000',
                            padding: 10,
                            flex: 1,
                          }}>
                          {item.meaning}
                        </Text>
                        <Text style={{color: '#000', fontSize: 12}}>
                          {item.position}
                        </Text>
                      </View>
                    }></FlipCard>
                </View>
              );
            })}
          </View>

          <TouchableOpacity
            onPress={() => {
              props.navigation.push('DiaryAdd', {
                drawId: drawId,
              });
            }}>
            <View style={styles.button}>
              <Text style={{fontSize: 17, color: '#000000'}}>Deploy diary</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              explain();
            }}>
            <View style={styles.button}>
              <Text style={{fontSize: 17, color: '#000000'}}>Explain</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setVisible(false);
            }}>
            <View style={styles.cancelButton}>
              <Text style={{fontSize: 17, color: '#000'}}>Close</Text>
            </View>
          </TouchableOpacity>
        </View>
      </Modal>

      <Modal
        visible={explainVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}>
        <View style={{alignItems: 'center', height:windowHeight-200,backgroundColor: '#000'}}>
          <ScrollView
            style={{height: 400, backgroundColor: '#000', width: '100%'}}>
            <Text style={{color: '#fff', padding: 20}}>
              {explainContent || 'Explaining...'}
            </Text>
          </ScrollView>
          <TouchableOpacity
            onPress={() => {
              props.navigation.push('DiaryAdd', {
                drawId: drawId,
              });
            }}>
            <View style={styles.button}>
              <Text style={{fontSize: 17, color: '#000000'}}>Deploy diary</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setExplainVisible(false);
            }}>
            <View style={styles.cancelButton}>
              <Text style={{fontSize: 17, color: '#000'}}>Close</Text>
            </View>
          </TouchableOpacity>
        </View>
      </Modal>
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
