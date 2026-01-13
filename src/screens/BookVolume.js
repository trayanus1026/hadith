import React, { useState, useEffect, useContext } from 'react';
import { 
  Button, 
  View, 
  Text, 
  SafeAreaView,
  Dimensions,
  StyleSheet } from 'react-native';
import AppContext from '../components/AppContext'
import { useIsFocused } from "@react-navigation/native";
import {PanGestureHandler, State} from 'react-native-gesture-handler';

const {width, height} = Dimensions.get('window');

function BookVolume({ navigation }) {
  const globalStore = useContext(AppContext);  
  const isFocused = useIsFocused();  
  
  let { bookNo, subBookNo } = globalStore.bookInfo

  const [bookVolume, setBookVolume] = useState(-1)
  const [bookTitle, setBookTitle] = useState("")

  useEffect(() => {
    let selectedBook = globalStore.totalHadiths[bookNo];
    let { book, volume, name } = selectedBook.list[subBookNo];

    setBookVolume(volume);
    setBookTitle(name);

    console.log("Current book sub - ", subBookNo);
  }, [isFocused])

  const handlePanGesture = async (evt) => {
    const { nativeEvent } = evt;
    if (nativeEvent.state == State.END && nativeEvent.translationY > -130 && nativeEvent.translationY < 130) {
      if (nativeEvent.velocityX > 0) {
        console.log('Swipe right');

        let {book, volume, name} = globalStore.totalHadiths[bookNo].list[subBookNo - 1];
        let prevBookTotalPages = globalStore.totalHadiths[bookNo].contents[name].length;
        globalStore.setBookInfo({bookNo: bookNo, subBookNo: subBookNo - 1, contentNo: prevBookTotalPages - 1})

        navigation.navigate('BookView');
      } else {
        console.log('Swipe left');
        globalStore.setBookInfo({bookNo: bookNo, subBookNo: subBookNo, contentNo: 0})
        
        navigation.navigate('BookView');
      }
    }
  };

  return (
    <View style={styles.container}>
      <PanGestureHandler onHandlerStateChange={handlePanGesture}>
        <SafeAreaView style={styles.content}>
          {bookVolume === -1 ? (
          <View style={styles.realContent}>
            <Text style={styles.title}>Bk. {subBookNo+1}: {bookTitle}</Text>        
          </View>) : (
          <View style={styles.realContent}>
              <Text style={styles.title}>Volume {bookVolume}</Text>
              <Text style={styles.subtitle}>Bk. {subBookNo+1}: {bookTitle}</Text>
          </View>        
          )}
        </SafeAreaView>
      </PanGestureHandler>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF4ED'
  },
  content: {
    flex: 1,
    justifyContent: 'center'
  },
  realContent: {
    margin: 30,
    padding: 30,
    borderBottomColor: '#E9CFC0',
    borderBottomWidth: 1,
    borderTopColor: '#E9CFC0',
    borderTopWidth: 1,
    justifyContent: 'center'
  },
  title: {
    textAlign: 'center',
    fontSize: 40,
    color: '#7A274C',
    fontFamily: 'Rufina-Regular',
  },
  subtitle: {
    marginTop: 10,
    textAlign: 'center',
    fontSize: 20,
    color: '#7A274C',
    fontFamily: 'Lora-Regular',
  }
});

export default BookVolume;