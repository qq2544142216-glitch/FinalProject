import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { navigationRef } from "./navigation/NavigationService";

import React from 'react';
import BottomTab from './router/BottomTab';
import Login from './screens/login';
import LRHome from './screens/lrhome';
import Signup from './screens/signup';
import mine from './screens/mine';
import Draw from './screens/home/draw';
import CommunityAdd from './screens/community/add';
import DiaryAdd from './screens/diary/add';
import Vip from './screens/vip/vip';
import InputQuestion from './screens/home/inputQuestion';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#92C2DD' },
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 24,
            color: 'black',
          },
          headerTitleAlign: 'center',
        }}>
        <Stack.Screen
          name="home"
          screenOptions={{
            headerShown: false,
          }}
          component={BottomTab}
          options={{ headerLeft: props => null, headerShown: false }}
        />

        <Stack.Screen
          name="login"
          component={Login}
          options={{
            headerTitle: "Sign in",
            headerTintColor: 'black',
            headerBackTitleVisible: false,
          }}
        />
        <Stack.Screen
          name="lrhome"
          component={LRHome}
          options={{
            headerTintColor: 'black',
            headerShown: false,
            headerBackTitleVisible: false,
          }}
        />
        <Stack.Screen
          name="signup"
          component={Signup}
          options={{
            headerTitle: "Sign up",
            headerTintColor: 'black',
            headerBackTitleVisible: false,
          }}
        />



        <Stack.Screen
          name="mine"
          component={mine}

          options={{
            headerTintColor: '#fff',
            headerStyle: {
              backgroundColor: '#535FFF',
            },
            headerTitleStyle: {
              color: "#fff"
            },
            headerShown: true,
            headerBackTitleVisible: false,
          }}
        />
        <Stack.Screen
          name="Draw"
          component={Draw}
          options={{
            headerTintColor: '#fff',
            headerStyle: {
              backgroundColor: '#000',
              borderBottomWidth:0
            },
            headerTitleStyle: {
              color: "#fff"
            },
            headerShown: true,
            headerBackTitleVisible: false,
          }}
        />
        <Stack.Screen
          name="CommunityAdd"
          component={CommunityAdd}
          options={{
            headerTintColor: '#fff',
             headerTitle: "Deploy",
            headerStyle: {
              backgroundColor: '#000',
              borderBottomWidth:0
            },
            headerTitleStyle: {
              color: "#fff"
            },
            headerShown: true,
            headerBackTitleVisible: false,
          }}
        />
        <Stack.Screen
          name="DiaryAdd"
          component={DiaryAdd}
          options={{
            headerTintColor: '#fff',
             headerTitle: "Diary Deploy",
            headerStyle: {
              backgroundColor: '#000',
              borderBottomWidth:0
            },
            headerTitleStyle: {
              color: "#fff"
            },
            headerShown: true,
            headerBackTitleVisible: false,
          }}
        />
        <Stack.Screen
          name="Vip"
          component={Vip}
          options={{
            headerTintColor: '#fff',
             headerTitle: "Vip packages",
            headerStyle: {
              backgroundColor: '#000',
              borderBottomWidth:0
            },
            headerTitleStyle: {
              color: "#fff"
            },
            headerShown: true,
            headerBackTitleVisible: false,
          }}
        />
        <Stack.Screen
          name="InputQuestion"
          component={InputQuestion}
          options={{
            headerTintColor: '#fff',
             headerTitle: "Input Question",
            headerStyle: {
              backgroundColor: '#000',
              borderBottomWidth:0
            },
            headerTitleStyle: {
              color: "#fff"
            },
            headerShown: true,
            headerBackTitleVisible: false,
          }}
        />
       
      </Stack.Navigator>
      
    </NavigationContainer>
  );
}