import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import Home from "../screens/home";
import Mine from "../screens/mine";
import Diary from '../screens/diary/diary';
import Community from '../screens/community/community';

import Ionicons from "react-native-vector-icons/Ionicons";
import { TouchableOpacity } from "react-native";
const Tab = createBottomTabNavigator();

const BottomTab = ({navigation}) => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        tabBarStyle: {
          height: 70, // 自定义高度
          paddingTop: 10,
          backgroundColor:"#000"
        },
        tabBarActiveTintColor: "#fff",
        tabBarLabelStyle: { fontSize: 12, fontWeight: "normal" },
      }}
    >
      <Tab.Screen
        name="Home"
        component={Home}
        options={{
          headerShown: false,
          tabBarLabel: "Home",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Diary"
        component={Diary}
        options={{
          tabBarLabel: "Diary",
          headerTitle: "Diary",
          headerStyle:{
            backgroundColor:"#000",
            
          },
          headerTitleStyle:{
            color:"#fff",
          },
          headerTitleAlign: "center",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="games" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Community"
        component={Community}
        options={{
          tabBarLabel: "Community",
          headerTitle: "Community",
           headerStyle:{
            backgroundColor:"#000",
          },
          headerTitleStyle:{
            color:"#fff",
          },
          headerRight: () => (
          <TouchableOpacity
            style={{ marginRight: 15 }}
            onPress={() => {
              console.log('Right button clicked');
              navigation.navigate("CommunityAdd");
            }}
          >
            <MaterialIcons name="add" size={26} color="#fff" />
          </TouchableOpacity>
        ),
          headerTitleAlign: "center",

          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="games" color={color} size={size} />
          ),
        }}
      />

      <Tab.Screen
        name="Mine"
        component={Mine}
        options={{
          tabBarLabel: "Mine",
          headerTitle: "Mine",
          headerStyle:{
            backgroundColor:"#000",  
          },
          headerTitleStyle:{
            color:"#fff",
          },
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="account-circle" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default BottomTab;
