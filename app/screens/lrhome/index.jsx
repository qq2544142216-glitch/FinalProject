import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Image, StyleSheet, Text, View, Dimensions, Button, TouchableOpacity } from 'react-native';
import { TextInput } from 'react-native-gesture-handler';
const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;
import Ionicons from 'react-native-vector-icons/Ionicons';

export default function App(props) {
  const { push } = props.navigation;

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
      <Image style={styles.bgImage} resizeMode="cover" source={require('../../assets/walk.jpeg')}></Image>

      <View style={{ paddingTop: 150, paddingHorizontal: 20, alignItems: "center" }}>
        <Text style={{ fontSize: 20, color: "#000" }}>Happy Tarot!</Text>
      </View>
      <View style={{ justifyContent: "center", alignItems: "center" }}>
        <TouchableOpacity onPress={() => {
          push("signup");
        }}>
          <View style={styles.signUpButton}>
            <Text style={{ fontSize: 17, color: "#000", fontWeight: "bold" }}>Sign up</Text>
          </View>
        </TouchableOpacity>
      </View>
      <View style={{ justifyContent: "center", alignItems: "center" }}>
        <TouchableOpacity onPress={() => {
          push("login");
        }}>
          <View style={styles.signInButton}>
            <Text style={{ fontSize: 17, color: "#000", fontWeight: "bold" }}>Sign in</Text>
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
    flex: 1
  },
  bgImage: {
    width: windowWidth,
    height: windowHeight + 50,
    position: "absolute",
    top: 0,
    left: 0,
    resizeMode: "stretch",
    opacity: 0.6
  },
  focusImage: {
    marginTop: windowWidth * 0.2,
    width: windowWidth,
    height: windowWidth * 0.35,
  },
  input: {
    height: 50,
    backgroundColor: "#3E3738aa",
    marginTop: 20,
    marginHorizontal: 20,
    borderRadius: 5,
    color: "#fff",
    width: "100%",
    paddingLeft: 10,
  },
  signUpButton: {
    marginTop: 150,
    width: 300,
    backgroundColor: "#277CF9dd",
    textAlign: "center",
    borderRadius: 30,
    height: 45,
    alignItems: "center",
    justifyContent: "center"
  },
  signInButton: {
    marginTop: 20,
    width: 300,
    backgroundColor: "#F71639dd",
    textAlign: "center",
    borderRadius: 30,
    height: 45,
    alignItems: "center",
    justifyContent: "center"
  }
});