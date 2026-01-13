import React, { useState, useEffect, useCallback, useContext } from "react";
import {
  ImageBackground,
  Image,
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  AlertIOS,
  Alert,
  ScrollView,
  Switch,
  TouchableOpacity,
  Share,
  Linking,
  Dimensions,
} from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import Mailer from "react-native-mail";
import PushNotificationIOS from "@react-native-community/push-notification-ios";
import AsyncStorage from "@react-native-community/async-storage";
import AppContext from "../components/AppContext";
import {
  getStatusBarHeight,
  getBottomSpace,
} from "react-native-iphone-screen-helper";
import {
  useNavigation,
  useRoute,
  useIsFocused,
} from "@react-navigation/native";
import * as StoreReview from "react-native-store-review";
import DateTimePicker from "react-native-modal-datetime-picker";

import FocusAwareStatusBar from "../components/FocusAwareStatusBar";

const { width, height } = Dimensions.get("window");

function Settings() {
  const globalStore = useContext(AppContext);
  const navigation = useNavigation();
  const route = useRoute();
  const isFocused = useIsFocused();

  const [hadith, setHadith] = useState(false);
  const [reminder, setReminder] = useState(false);
  const [bDateTimePickerVisible, setDateTimePickerVisible] = useState(false);

  useEffect(() => {
    PushNotificationIOS.addEventListener(
      "localNotification",
      onRemoteNotification
    );

    const { dailyEnablefromHome } = route.params ?? {};
    if (dailyEnablefromHome) {
      console.log("Woohoo--");
      setTimeout(() => {
        if (!hadith) {
          handleHaidthSwitch(true);
        }
      }, 300);
    }

    getData();
  }, [getData]);

  const onRemoteNotification = (notification) => {
    const isClicked = notification.getData().userInteraction === 1;

    if (isClicked) {
      console.log("onLocalNotification ~ isClicked");
      navigation.navigate("Home");
    }
  };

  const getData = useCallback(async () => {
    const valueHaidth = await AsyncStorage.getItem("@dailyhadith");
    if (JSON.parse(valueHaidth) !== null) {
      setHadith(JSON.parse(valueHaidth));
    } else {
      setHadith(false);
    }

    const valueReminder = await AsyncStorage.getItem("@dailyreminder");
    if (JSON.parse(valueReminder) !== null) {
      setReminder(JSON.parse(valueReminder));
    } else {
      setReminder(false);
    }
  }, []);

  hideDateTimePicker = () => {
    setDateTimePickerVisible(false);
    PushNotificationIOS.cancelAllLocalNotifications();
  };

  handleDatePicked = (pickedDate) => {
    hideDateTimePicker();

    //schedule notifications
    setHadith(true);
    AsyncStorage.setItem("@dailyhadith", JSON.stringify(true));

    var today = new Date();
    var firstDate = new Date(
      today.getFullYear() + globalStore.appInstalledDate
    );
    var msDiff = today.getTime() - firstDate.getTime();
    var days = Math.floor(msDiff / (1000 * 60 * 60 * 24));

    var fireDate = new Date();
    for (let i = 0; i < 64; i++) {
      if (i > 0) {
        fireDate.setDate(fireDate.getDate() + 1);
      }

      fireDate.setHours(pickedDate.getHours(), pickedDate.getMinutes(), 0, 0);

      let newIdx = days + i;
      if (newIdx >= 365) {
        newIdx -= 365;
      }

      PushNotificationIOS.scheduleLocalNotification({
        alertTitle: "Daily Hadith",
        alertBody: globalStore.dailyHadiths[newIdx].content,
        fireDate: fireDate.getTime(),
      });
    }

    if (StoreReview.isAvailable) {
      StoreReview.requestReview();
    }
  };

  const handleHaidthSwitch = (value) => {
    //PushNotificationIOS.cancelLocalNotifications({type: 'daily'});
    PushNotificationIOS.cancelAllLocalNotifications();
    if (value) {
      PushNotificationIOS.checkPermissions((permissions) => {
        if (permissions.alert) {
          setDateTimePickerVisible(true);

          /*
          PushNotificationIOS.scheduleLocalNotification({
              alertTitle: "Daily Hadith",
              alertBody: "How are you feeling today?",
              fireDate: new Date().getTime() + 1000,
              repeatInterval: 'day',
              userInfo: {type: 'daily'}
            });  
          */
        } else {
          PushNotificationIOS.requestPermissions().then((perms) => {
            handleHaidthSwitch(value);
          });
        }
      });
    } else {
      setHadith(false);
      AsyncStorage.setItem("@dailyhadith", JSON.stringify(false));
    }
  };

  const handleReminderSwitch = (value) => {
    PushNotificationIOS.cancelLocalNotifications({ type: "reminder" });

    if (value) {
      PushNotificationIOS.checkPermissions((permissions) => {
        if (permissions.alert) {
          setReminder(true);
          AsyncStorage.setItem("@dailyreminder", JSON.stringify(true));

          PushNotificationIOS.scheduleLocalNotification({
            alertTitle: "Reminder",
            alertBody: "How are you feeling today?",
            fireDate: new Date().getTime() + 86400000,
            repeatInterval: "day",
            userInfo: { type: "reminder" },
          });
        } else {
          PushNotificationIOS.requestPermissions().then((perms) => {
            handleReminderSwitch(value);
          });
        }
      });
    } else {
      setReminder(false);
      AsyncStorage.setItem("@dailyreminder", JSON.stringify(false));
    }
  };

  const handleAutosuggestQuestions = (value) => {
    globalStore.setAutoSuggest(value);
    AsyncStorage.setItem("@autosuggest", JSON.stringify(value));
  };

  const handleRate = () => {
    const itunesItemId = 1596647132;
    Linking.openURL(
      `https://apps.apple.com/app/apple-store/id${itunesItemId}?action=write-review`
    );

    /*
    if (StoreReview.isAvailable) {
      console.log("requesting app store view");
      StoreReview.requestReview();
    }
    */
  };

  const handleSendFeedback = () => {
    Mailer.mail(
      {
        subject: "Hadith app",
        recipients: ["baris@mind-matters.co"],
        ccRecipients: [],
        bccRecipients: [],
        body: "",
      },
      (error, event) => {
        if (error) {
          Alert.alert(
            "Error",
            "Could not send mail. Please send a mail to baris@mind-matters.co"
          );
        }
      }
    );
  };

  const handleShare = async () => {
    try {
      const result = await Share.share({
        subject: "",
        message:
          "Thought you might find this app helpful...\r\n\r\nhttps://apps.apple.com/us/app/the-daily-hadith/id1596647132",
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // shared with activity type of result.activityType
        } else {
          // shared
        }
      } else if (result.action === Share.dismissedAction) {
        // dismissed
      }
    } catch (error) {
      alert(error.message);
    }
  };

  const closeSettings = () => {
    navigation.pop();
  };

  return (
    <View style={styles.container}>
      <FocusAwareStatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <TouchableOpacity
          style={styles.settings}
          onPress={() => closeSettings()}
          hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
        >
          <MaterialCommunityIcons name="close" color="#C17C74" size={26} />
        </TouchableOpacity>
      </View>
      <ScrollView
        style={styles.scrollContainer}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
      >
        <View>
          <View style={[styles.buttonContainer, { marginTop: 5 }]}>
            <View style={styles.button}>
              <Text style={styles.buttonText}>{"Send me a daily hadith"}</Text>
              <Switch
                trackColor={{ true: "#A91F5B" }}
                value={hadith}
                onValueChange={(value) => handleHaidthSwitch(value)}
              />
            </View>
          </View>
          <View style={[styles.buttonContainer, { marginTop: 5 }]}>
            <View style={styles.button}>
              <Text style={styles.buttonText}>{"Autosuggest questions"}</Text>
              <Switch
                trackColor={{ true: "#A91F5B" }}
                value={globalStore.autoSuggest}
                onValueChange={(value) => handleAutosuggestQuestions(value)}
              />
            </View>
          </View>
          {/*
          <View style={styles.buttonContainer}>
            <View
              style={styles.button}>
              <Text style={styles.buttonText}>{'Daily reminder'}</Text>
              <Switch
                trackColor={{true: '#A91F5B'}}
                value={reminder}
                onValueChange={(value) => handleReminderSwitch(value)}
              />
            </View>
          </View>
        */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.button}
              onPress={handleSendFeedback}
            >
              <Text style={styles.buttonText}>{"Send us your feedback"}</Text>
              <MaterialCommunityIcons name="email" color="#A91F5B" size={32} />
            </TouchableOpacity>
          </View>
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.button} onPress={handleRate}>
              <Text style={styles.buttonText}>{"Rate this app"}</Text>
              <MaterialCommunityIcons name="star" color="#A91F5B" size={32} />
            </TouchableOpacity>
          </View>
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.button} onPress={handleShare}>
              <Text style={styles.buttonText}>{"Share this app"}</Text>
              <MaterialCommunityIcons
                name="share-variant"
                color="#A91F5B"
                size={32}
              />
            </TouchableOpacity>
          </View>
        </View>
        <DateTimePicker
          isVisible={bDateTimePickerVisible}
          onConfirm={handleDatePicked}
          onCancel={hideDateTimePicker}
          mode="time"
          is24Hour={false}
          date={new Date()}
          titleIOS="Pick your reminder time"
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6E0D3",
  },
  header: {
    position: "relative",
    height: 110,
    alignItems: "center",
    marginTop: getStatusBarHeight(),
  },
  settings: {
    position: "absolute",
    right: 25,
    top: 25,
  },
  title: {
    fontSize: 30,
    paddingTop: 40,
    color: "#583F3C",
    fontFamily: "Rufina-Bold",
  },
  scrollContainer: {
    width: "100%",
    marginTop: 0,
    paddingHorizontal: 20,
  },
  buttonContainer: {
    marginBottom: 20,
  },
  button: {
    height: 65,
    width: "100%",
    flexDirection: "row",
    shadowColor: "rgba(0,0,0,.1)",
    shadowOpacity: 1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 0 },
    backgroundColor: "#FFF4ED",
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#E1E1E1",
    justifyContent: "space-between",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  buttonText: {
    fontSize: 18,
    textAlign: "left",
    color: "#7A274C",
    fontFamily: "Lora-Regular",
  },
});

export default Settings;
