import React, { useRef, useState, useEffect } from 'react';
import { 
  Button, 
  View, 
  Text, 
  SafeAreaView,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Alert,
  Animated,
  StyleSheet,
  useWindowDimensions } from 'react-native';

import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { TabView, SceneMap } from 'react-native-tab-view';
import { getStatusBarHeight, getBottomSpace } from 'react-native-iphone-screen-helper'

import Contents from './Contents'
import Bookmarks from './Bookmarks'

const {width, height} = Dimensions.get('window');

const renderScene = SceneMap({
  first: Contents,
  second: Bookmarks,
});

function BookMenu({ navigation }) {
  const layout = useWindowDimensions();

  const [index, setIndex] = useState(0);
  const [routes, setRoutes] = useState([{key: 'first', title: 'Contents'}, {key: 'second', title: 'Bookmarks'}]);

  _handleIndexChange = (index) => setIndex(index);

  const renderTabBar = () => {
    return (
      <View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.topNavContainer}>
        <View style={styles.topNav}>
          <View style={styles.buttons}>
            <TouchableOpacity
              style={{paddingLeft:10,paddingRight: 20}}
              onPress={() => setIndex(0)}
              hitSlop={{top: 25, left: 25, right: 25, bottom: 25}}>
              <Text style={[styles.navText, {color: index==0?'rgba(122,39,76,1)':'rgba(122,39,76,0.6)'}]}>Contents</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setIndex(1)}
              hitSlop={{top: 25, left: 25, right: 25, bottom: 25}}>
              <Text style={[styles.navText, {color: index==1?'rgba(122,39,76,1)':'rgba(122,39,76,0.6)'}]}>Bookmarks</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            hitSlop={{top: 25, left: 25, right: 25, bottom: 25}}>
          <MaterialCommunityIcons name="close" color='#A91F5B' size={24} />
          </TouchableOpacity>
        </View>        
      </View>
      <View style={styles.content}>
        <TabView
          navigationState={{index, routes}}
          renderScene={renderScene}
          renderTabBar={renderTabBar}
          onIndexChange={setIndex}
          initialLayout={{ width: layout.width}}      
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4E2D7'
  },
  topNavContainer: {
    zIndex: 999,
    height: 60,
    marginTop: getStatusBarHeight()
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#F4E2D7',
    marginBottom: getBottomSpace()
  },
  realContent: {
    margin: 30,
    paddingTop: 30,
    paddingBottom: 30,
    borderBottomColor: '#E9CFC0',
    borderBottomWidth: 1,
    borderTopColor: '#E9CFC0',
    borderTopWidth: 1,
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
    fontSize: 24,
    color: '#7A274C',
    fontFamily: 'Lora-Regular',
  },
  text: {
    fontSize: 16,
    color: '#7A274C',
    fontFamily: 'Lora-Regular',
  },
  topNav: {
    paddingLeft: 20,
    paddingRight: 20,
    height: 60,
    backgroundColor: '#F4E2D7',
    alignItems: 'center', 
    flexDirection: "row",
    justifyContent: "space-around",
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 2,
    shadowOffset: {width: 1, height: 4},
  },  
  buttons: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center'
  },
  navText: {
    fontSize: 20,
    color: '#7A274C',
    fontFamily: 'Lora-Regular',
    textAlign: "center"
  }
});

export default BookMenu;
