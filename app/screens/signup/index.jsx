import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { Image, StyleSheet, Text, View, Dimensions, Button, TouchableOpacity, KeyboardAvoidingView } from 'react-native';
import { TextInput } from 'react-native-gesture-handler';
import * as api from "../../api/api";
const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Alert } from 'react-native'
import { register } from '../../utils/storage';
export default function App(props) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rpassword, setRPassword] = useState("");
  const { push } = props.navigation;

  const submit = async () => {
    if (username == "") {
      Alert.alert('Please input username!');
      return;
    }
  
    if (email == "") {
      Alert.alert('Please input email!');
      return;
    }
    if (password == "") {
      Alert.alert('Please input password!');
      return;
    }
    if (password !== rpassword) {
      Alert.alert('Please confirm password!');
      return;
    }
    console.log("username",username);
    let res = await api.signup({
      username,
      email,
      password,
      id: new Date().getTime() + ""
    })
    Alert.alert('Sign up success!');
    push("login");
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
      <KeyboardAvoidingView behavior="padding" enabled>
        <View>
          <TextInput style={styles.input} placeholder='Username' value={username} onChangeText={(text) => {
            setUsername(text);
          }}></TextInput>
        </View>
       
        <View>
          <TextInput style={styles.input} placeholder='Email' value={email} onChangeText={(text) => {
            setEmail(text);
          }}></TextInput>
        </View>
        <View> 
          <TextInput secureTextEntry={true} style={styles.input} placeholder='Password' value={password} onChangeText={(text) => {
            setPassword(text);
          }}></TextInput>
        </View>
        <View>
          <TextInput secureTextEntry={true} style={styles.input} placeholder='Confirm password' value={rpassword} onChangeText={(text) => {
            setRPassword(text);
          }}></TextInput>
        </View>
      </KeyboardAvoidingView>
      <View style={{ justifyContent: "center", alignItems: "center" }}>
        <TouchableOpacity onPress={() => {
          submit();
        }}>
          <View style={styles.button}>
            <Text style={{ fontSize: 17, color: "#fff" }}>Sign up</Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    backgroundColor: "#fff",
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
    borderRadius: 5,
    color: "#333",
    width: "100%",
    paddingLeft: 10,
    borderBottomColor: "#ddd",
    borderBottomWidth: 1
  },
  button: {
    marginTop: 40,
    width: 300,
    backgroundColor: "#F71639dd",
    textAlign: "center",
    borderRadius: 10,
    height: 45,
    alignItems: "center",
    justifyContent: "center"
  }
});