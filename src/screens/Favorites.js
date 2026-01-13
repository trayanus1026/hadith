import React, { useState, useContext } from 'react';
import { 
	ImageBackground, 
	Image, 
	StyleSheet, 
	Text, 
	View, 
	SafeAreaView, 
	FlatList,
  TouchableOpacity,
	Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-community/async-storage';

import AppContext from "../components/AppContext";
import FocusAwareStatusBar  from '../components/FocusAwareStatusBar';
import FavItem from '../components/FavItem';
import ReadMoreModal from '../components/ReadMoreModal';
import { getContentNoFromHadithInfo, checkFav, removeFav, generateUUID } from '../utils';
import { getStatusBarHeight, getBottomSpace } from 'react-native-iphone-screen-helper'
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const {width, height} = Dimensions.get('window');

function Favorites() {
  const navigation = useNavigation();  
  const globalStore = useContext(AppContext);  

  const [isModalVisible, setModalVisible] = useState(false);  
  const [hadith, setHadith] = useState({})

  const closeModal = () => {
    setModalVisible(false);
  }

  const onPressReadInBook = (selectedHadith) => {
    setModalVisible(false);
    let realContentInfo = getContentNoFromHadithInfo(globalStore.totalHadiths, selectedHadith);
    globalStore.setBookInfo({bookNo: selectedHadith.bid, subBookNo: realContentInfo.subBookNo, contentNo: realContentInfo.contentNo})
    navigation.navigate('BookView')
  }

  const handleFav = (item) => {
    globalStore.setFavHadiths(prevState => {
      let newState = []
      if (checkFav(prevState, item)) {
        newState = removeFav(prevState, item)      
      } else {
        newState = [item, ...prevState];
      }

      AsyncStorage.setItem('@favorites', JSON.stringify(newState));

      return newState;
    });    
  }

  const itemPressed = (item) => {
    setHadith(item)
	  setModalVisible(true);
  }

  const renderItem = ({ item }) => (
    <FavItem info={item} favChange={handleFav} itemPressed={itemPressed} />
  );

  return (
    <View style={styles.container}>
      <FocusAwareStatusBar barStyle="dark-content"/>    
      <View style={styles.header}>
        <Text style={styles.title}>Favorites</Text>
        <TouchableOpacity
          style={styles.settings}
          onPress={() => navigation.navigate('Settings')}
          hitSlop={{top: 25, left: 25, right: 25, bottom: 25}}>
          <MaterialCommunityIcons name="cog" color='#C17C74' size={26} />
        </TouchableOpacity>        
      </View>
      {globalStore.favHadiths.length == 0 ? (
      <View style={{flex: 1,justifyContent:'center',alignItems:'center', marginBottom: getBottomSpace()}}>
        <Text style={{color: '#7A274C', fontSize: 16, fontFamily: 'Lora-Regular'}}>No Favorites!</Text>
      </View>) : (
      <FlatList style={{paddingHorizontal: 20, marginBottom: 10}}
        data={globalStore.favHadiths}
        renderItem={renderItem}
        keyExtractor={item => generateUUID(10)}
      />
      )}

      {isModalVisible && <ReadMoreModal hadith={hadith.content_arabic ? hadith : {...hadith, content_arabic: ""}} dynamicColor={true} closeModal={closeModal} onPressReadInBook={onPressReadInBook} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6E0D3'
  },
  header: {
    position: 'relative',
    height: 110,
    alignItems: 'center',
    marginTop: getStatusBarHeight()
  },
  settings: {
    position: 'absolute',
    right: 25,
    top: 25,
  },
  title: {
    fontSize: 30,
    paddingTop: 40,
    color: '#583F3C',
    fontFamily: 'Rufina-Bold'
  },
  scrollContainer: {
    width: '100%',
    marginTop: 0,
    paddingHorizontal: 25
  },

});

export default Favorites;