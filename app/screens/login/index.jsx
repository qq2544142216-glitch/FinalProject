import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  View,
  Dimensions,
  Button,
  TouchableOpacity,
  Alert,
} from "react-native";
import { TextInput } from "react-native-gesture-handler";
const windowWidth = Dimensions.get("window").width;
const windowHeight = Dimensions.get("window").height;
import Ionicons from "react-native-vector-icons/Ionicons";
import * as storage from "../../utils/storage";
import * as api from "../../api/api";

export default function App(props) {
  const { push } = props.navigation;
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const login = async () => {
    let res = await api.login({
      username,
      password,
    });
    if (!res) {
      Alert.alert("Username or password is not correct");
      return;
    }

    await storage.saveUser(res.userInfo);
    await storage.saveToken(res.token)
    push("home");
  };
  return (
    <View style={styles.container}>
      <StatusBar
        animated={false}
        hidden={false}
        networkActivityIndicatorVisible={false}
        showHideTransition={"fade"}
        backgroundColor="rgba(255,255,255,0)"
        translucent={true}
        barStyle={"light-content"} // enum('default', 'light-content', 'dark-content')
      />
      <Image
        style={styles.bgImage}
        resizeMode="cover"
        source={require("../../assets/login.jpg")}
      ></Image>
      <View style={{ paddingTop: 180 }}>
        <Text style={{ fontSize: 30, color: "#fff" }}>Sign in</Text>
      </View>
      <View>
        <TextInput
          style={styles.input}
          value={username}
          onChangeText={(text) => {
            setUsername(text);
          }}
          placeholderTextColor="#D1CDD0"
          placeholder="Username"
        ></TextInput>
      </View>
      <View>
        <TextInput
          style={styles.input}
          secureTextEntry={true}
          value={password}
          onChangeText={(text) => {
            setPassword(text);
          }}
          placeholderTextColor="#D1CDD0"
          placeholder="Password"
        ></TextInput>
      </View>
      <View style={{ justifyContent: "center", alignItems: "center" }}>
        <TouchableOpacity
          onPress={() => {
            login();
          }}
        >
          <View style={styles.button}>
            <Text style={{ fontSize: 18, color: "#fff" }}>Sign in</Text>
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
    padding: 20,
  },
  bgImage: {
    width: windowWidth,
    height: windowHeight + 50,

    position: "absolute",
    top: 0,
    left: 0,
    resizeMode: "stretch",
  },
  input: {
    height: 50,
    backgroundColor: "#3E3738aa",
    marginTop: 20,
    borderRadius: 5,
    color: "#fff",
    width: "100%",
    paddingLeft: 10,
  },
  button: {
    marginTop: 20,
    width: 300,
    backgroundColor: "#F71639dd",
    textAlign: "center",
    borderRadius: 30,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
});
