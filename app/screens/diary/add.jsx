import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View, Dimensions, Button, TouchableOpacity, KeyboardAvoidingView } from 'react-native';
import { ScrollView, TextInput } from 'react-native-gesture-handler';
import * as api from "../../api/api";
const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Alert } from 'react-native'
import { addJiankang, queryJiankang, register } from '../../utils/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
export default function CommunityAdd(props) {
  const [content, setContent] = useState("");
  const [mood, setMood] = useState(null);
  const [moodList, setMoodList] = useState([
    {
      title:"happy",
      img:"😄"
    },
     {
      title:"frustrated",
      img:"🙍"
    },
     {
      title:"frustrated",
      img:"💔"
    },
     {
      title:"quiet",
      img:"😐"
    }
  ]);

  const { push } = props.navigation;
  const submit = async () => {
    if (content == "") {
      Alert.alert('Please input content!');
      return;
    }
     if (!mood ) {
      Alert.alert('Please choose mood!');
      return;
    }

    let res = await api.saveDiary(
      {content,mood:mood.title,drawId:props.route.params.drawId})
    if (res) {
      Alert.alert('Save success!');

    } 

    props.navigation.goBack();
  }



  return (
    <View style={styles.container}>
      <StatusBar
        animated={false} 
        hidden={false}  
        networkActivityIndicatorVisible={false}
        showHideTransition={'fade'}
        backgroundColor='rgba(255,255,255,0)'
        translucent={true}
        barStyle={'light-content'}
      />
      <View>
        <ScrollView horizontal>
          {moodList.map((item)=>{
            return <TouchableOpacity onPress={()=>{
              setMood(item);
            }} style={{backgroundColor:mood===item?"#000":"#666",padding:20,borderRadius:10,marginRight:10}}><Text style={{fontSize:30}}>{item.img}</Text></TouchableOpacity>
          })}
        </ScrollView>
      </View>
      <KeyboardAvoidingView behavior="padding" enabled style={{ flex: 1 }}>
        <View>
          <TextInput style={styles.input} placeholder='Input Content' keyboardType='numeric' value={content} onChangeText={(text) => {
            setContent(text);
          }}></TextInput>
        </View>
        <View style={{ justifyContent: "center", alignItems: "center" }}>
          <TouchableOpacity onPress={() => {
            submit();
          }}>
            <View style={styles.button}>
              <Text style={{ fontSize: 17, color: "#000000" }}>Save</Text>
            </View>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    backgroundColor: "#333",
    padding: 20
  },
  headimg: {
    marginTop: 20,
    width: 80,
    height: 80,
    resizeMode: "stretch",
  },
  input: {
    height: 50,
    marginTop: 10,
    color: "#fff",
    width: "100%",
    paddingLeft: 10,
    backgroundColor:"#000"
  },
  button: {
    marginTop: 40,
    width: 300,
    backgroundColor: "#ffff00",
    textAlign: "center",
    borderRadius: 10,
    height: 45,
    alignItems: "center",
    justifyContent: "center"
  }
});