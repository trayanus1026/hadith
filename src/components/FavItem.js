import React from 'react';
import { 
  SafeAreaView, 
  View, 
  FlatList, 
  StyleSheet, 
  Text, 
  TouchableOpacity,
  Dimensions,
  StatusBar } from 'react-native';

import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const {width, height} = Dimensions.get('window');

const FavItem = ({ info, itemPressed, favChange }) => {
  let {book, number, content} = info;

  return (
    <View style={{marginTop: -3}}>
      <TouchableOpacity style={styles.container} onPress={() => itemPressed(info)}>
        <Text numberOfLines={3} style={[styles.title, {flexWrap: 'wrap',ellipsizeMode:'end'}]}>{book}.{number}: {content}</Text>
        <TouchableOpacity
          onPress={() => favChange(info)}
          hitSlop={{top: 25, left: 25, right: 25, bottom: 25}}>
          <MaterialCommunityIcons name="heart" color='#A91F5B' size={20} />
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
    width: '100%',
    flexDirection: 'row',
    shadowColor: 'rgba(0,0,0,.1)',
    shadowOpacity: 1,
    shadowRadius: 3,
    shadowOffset: {width: 0, height: 0},
    backgroundColor: '#FFF4ED',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E1E1E1',
    justifyContent: 'space-between',
  },
  title: {
    width: width - 96,
    fontSize: 16,
    textAlign: 'left',
    color: '#7A274C',
    fontFamily: 'Lora-Regular',
  },
});

export default FavItem