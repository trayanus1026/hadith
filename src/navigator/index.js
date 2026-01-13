import React, { useEffect, useState, useRef, useContext } from 'react';
import { Text, View, AppState, Linking } from 'react-native';
import { createStackNavigator, TransitionPresets  } from "@react-navigation/stack";
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createMaterialBottomTabNavigator } from '@react-navigation/material-bottom-tabs';
import { getFocusedRouteNameFromRoute } from "@react-navigation/native";
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Toast from 'react-native-toast-message';
import type { BaseToastProps } from 'react-native-toast-message';
import { BaseToast, ErrorToast, InfoToast } from 'react-native-toast-message';
import { getStatusBarHeight, getBottomSpace } from 'react-native-iphone-screen-helper'
import AppContext from '../components/AppContext';

import Home from '../screens/Home';
import Read from '../screens/Read';
import Favorites from '../screens/Favorites';
import Chat from '../screens/Chat';
import Settings from '../screens/Settings';

import BookTitle from '../screens/BookTitle';
import BookView from '../screens/BookView';
import BookVolume from '../screens/BookVolume';
import BookMenu from '../screens/BookMenu';

const Tab = createMaterialBottomTabNavigator();
const MainTab = ({route}) => {
  const params = route.params || {};
  const {linkType} = params;

  const globalStore = useContext(AppContext);  

  const [isMounted, setMounted] = useState(false);
  const navigation = useNavigation();
    
  useEffect(() => {
    setMounted(true);

    return () => {
      setMounted(false);
    };
  }, []);

  useEffect(() => {
    if (!isMounted) {
      return;
    }

    if (linkType) {
      globalStore.setDeepLinking(linkType);
      navigation.reset({
        index: 0,
        routes: [{ name: 'Main' }],
      });      
    }

  }, [isMounted, linkType]);

  return (
    <Tab.Navigator
      initialRouteName="Home"
      activeColor="#9B3763"
      inactiveColor="#C17C74"
      shifting={true}
      labelStyle={{ fontSize: 12 }}
    >
      <Tab.Screen
        name="Home"
        component={Home}
        options={{
          tabBarColor: '#FFF4ED',
          tabBarLabel: <Text style={{fontFamily:'Rufina-Bold',fontSize:10}}>Home</Text>,
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="home" color={color} size={26} />
          ),
        }}
      />
      <Tab.Screen
        name="Read"
        barStyle="#f9fe63"
        component={Read}
        options={{
          tabBarVisible: false,
          tabBarColor: '#FFF4ED',
          tabBarLabel: <Text style={{fontFamily:'Rufina-Bold',fontSize:10}}>Read</Text>,
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="book-open" color={color} size={26} />
          ),
        }}
      />
      <Tab.Screen
        name="Learn"
        barStyle="#19fef3"
        component={Chat}
        options={{
          tabBarColor: '#FFF4ED',
          tabBarLabel: <Text style={{fontFamily:'Rufina-Bold',fontSize:10}}>Learn</Text>,
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="chat" color={color} size={26} />
          ),
        }}
      />      
      <Tab.Screen
        name="Favorites"
        barStyle="#19fef3"
        component={Favorites}
        options={{
          tabBarColor: '#FFF4ED',
          tabBarLabel: <Text style={{fontFamily:'Rufina-Bold',fontSize:10}}>Favorites</Text>,
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="heart" color={color} size={26} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const toastConfig = {
  success: (props: BaseToastProps) => (
    <BaseToast {...props} text1NumberOfLines={3} />
  ),

  error: (props: BaseToastProps) => (
    <ErrorToast {...props} text1NumberOfLines={3} />
  ),

  info: (props: BaseToastProps) => (
    <InfoToast {...props} text1NumberOfLines={3} />
  ),
};

const HaidthNavigator = createStackNavigator();
function HaidthNavigatorScreen(props) {
  const navigation = useNavigation();
  const globalStore = useContext(AppContext);  

  const appState = useRef(AppState.currentState);
  const [appStateVisible, setAppStateVisible] = useState(appState.current);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        console.log('App has come to the foreground!');
      }

      appState.current = nextAppState;
      setAppStateVisible(appState.current);
    });

    const handleDeepLink = ({ url }) => {
      const route = url.replace(/.*?:\/\//g, '');
      const routeName = route.split('/')[0];

      if (routeName === 'main') {
        const linkType = route.split('/')[1];
        globalStore.setDeepLinking(linkType);
        console.log(linkType, routeName);
        navigation.reset({
          index: 0,
          routes: [{ name: 'Main' }],
        });      
      }
    };

    Linking.addEventListener('url', handleDeepLink);

    return () => {
      subscription.remove();// Linking.addEventListener('url', handleDeepLink);
    };
  }, []);

  return (
    <>
      <HaidthNavigator.Navigator
        screenOptions={{
          headerShown: false,
          gestureEnabled: false,
          gestureDirection: "horizontal",
        }}
        initialRouteName="Main"
      >
        <HaidthNavigator.Screen name="Main" component={MainTab}/>
        <HaidthNavigator.Screen name="BookTitle" component={BookTitle}/>
        <HaidthNavigator.Screen name="BookVolume" component={BookVolume} options={{animationEnabled: false}}/>
        <HaidthNavigator.Screen name="BookView" component={BookView} options={{animationEnabled: false}} />
        <HaidthNavigator.Screen name="BookMenu" component={BookMenu} options={{...TransitionPresets.ModalSlideFromBottomIOS}}/>
        <HaidthNavigator.Screen name="Settings" component={Settings} options={{...TransitionPresets.ModalSlideFromBottomIOS}}/>
      </HaidthNavigator.Navigator>
      <Toast config={toastConfig} position='top' topOffset={getStatusBarHeight()} />
    </>

  );
}
export default HaidthNavigatorScreen;
