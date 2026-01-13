import React, { useState, useEffect, useContext } from "react";
import {
  ImageBackground,
  Image,
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  Button,
  Platform,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import FocusAwareStatusBar from "../components/FocusAwareStatusBar";
import ReadMoreModal from "../components/ReadMoreModal";
import AppContext from "../components/AppContext";
import { useNavigation, useRoute } from "@react-navigation/native";
import {
  getContentNoFromHadithInfo,
  getFrameAsset,
  WidgetBundleID,
  arrBookNames,
} from "../utils";
import {
  isIphoneX,
  getStatusBarHeight,
  getBottomSpace,
} from "react-native-iphone-screen-helper";
import { useIsFocused } from "@react-navigation/native";
import AsyncStorage from "@react-native-community/async-storage";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";

import bg_morning from "../images/bg_morning.png";
import bg_morning_mt from "../images/bg_morning_mt.png";
import sun_morning from "../images/sun_morning.png";

import bg_afternoon from "../images/bg_afternoon.png";
import bg_afternoon_mt from "../images/bg_afternoon_mt.png";
import sun_afternoon from "../images/sun_afternoon.png";

import bg_evening from "../images/bg_evening.png";
import bg_evening_mt from "../images/bg_evening_mt.png";
import sun_evening from "../images/sun_evening.png";

import morning_bell from "../images/frame/morning_daily_bell.png";
import afternoon_bell from "../images/frame/afternoon_daily_bell.png";
import evening_bell from "../images/frame/evening_daily_bell.png";

import SharedGroupPreferences from "react-native-shared-group-preferences";

const { width, height } = Dimensions.get("window");

function Home() {
  const isFocused = useIsFocused();

  const navigation = useNavigation();

  const globalStore = useContext(AppContext);

  const [isModalVisible, setModalVisible] = useState(false);
  const [hadith, setHadith] = useState({});
  const [showYellow, setShowYellow] = useState(false);
  const [isMounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    return () => {
      setMounted(true);
    };
  }, []);

  useEffect(() => {
    async function fetchYellowInfo() {
      const savedValue = await AsyncStorage.getItem("@firsttime");
      if (JSON.parse(savedValue) !== null) {
        if (JSON.parse(savedValue)) {
          setShowYellow(false);
        } else {
          setShowYellow(true);
        }
      } else {
        setShowYellow(true);
      }
    }

    async function setWidget(firstDateTimestamp) {
      const hadiths = globalStore.dailyHadiths.map((item) => {
        const bookName = arrBookNames[item.bid];
        return {
          bookInfo: `${bookName}, ${item.book}.${item.number}`,
          content: item.content,
        };
      });

      const widgetData = {
        timestamp: firstDateTimestamp,
        hadiths,
      };

      try {
        await SharedGroupPreferences.setItem(
          "widgetKey",
          widgetData,
          WidgetBundleID
        );
      } catch (error) {
        console.log({ error });
      }
    }

    if (!isMounted) {
      return;
    }

    var today = new Date();
    var firstDate = new Date(
      today.getFullYear() + globalStore.appInstalledDate
    );
    var msDiff = today.getTime() - firstDate.getTime();
    var days = Math.floor(msDiff / (1000 * 60 * 60 * 24));
    setHadith(globalStore.dailyHadiths[days]);

    setWidget(firstDate.getTime());
    fetchYellowInfo();
  }, [isMounted, isFocused]);

  useEffect(() => {
    if (!isMounted) {
      return;
    }

    if (globalStore.deepLinking != "") {
      if (globalStore.deepLinking != "daily") {
        setTimeout(() => setModalVisible(true), 300);
      } else {
        globalStore.setDeepLinking("");
      }
    }
  }, [isMounted, globalStore.deepLinking]);

  const closeModal = () => {
    setModalVisible(false);
  };

  const onPressReadInBook = (selectedHadith) => {
    setModalVisible(false);

    setTimeout(() => {
      let realContentInfo = getContentNoFromHadithInfo(
        globalStore.totalHadiths,
        selectedHadith
      );
      globalStore.setBookInfo({
        bookNo: selectedHadith.bid,
        subBookNo: realContentInfo.subBookNo,
        contentNo: realContentInfo.contentNo,
      });
      navigation.navigate("BookView");
    }, 300);
  };

  const getAssets = () => {
    var today = new Date();
    var curHr = today.getHours();

    if (curHr < 12) {
      return {
        title: "Good morning!",
        background: bg_morning,
        background_mt: bg_morning_mt,
        sun: sun_morning,
        color: "#5d72fe",
      };
    } else if (curHr < 18) {
      return {
        title: "Good afternoon!",
        background: bg_afternoon,
        background_mt: bg_afternoon_mt,
        sun: sun_afternoon,
        color: "#f6845b",
      };
    } else {
      return {
        title: "Good evening!",
        background: bg_evening,
        background_mt: bg_evening_mt,
        sun: sun_evening,
        color: "#400f67",
      };
    }
  };

  const getBellAssets = () => {
    var today = new Date();
    var curHr = today.getHours();

    if (curHr < 12) {
      return {
        daily_bell: morning_bell,
        bgColor: "#FDCA70",
        textColor: "#6972D1",
      };
    } else if (curHr < 18) {
      return {
        daily_bell: afternoon_bell,
        bgColor: "#FDB270",
        textColor: "#9B3763",
      };
    } else {
      return {
        daily_bell: evening_bell,
        bgColor: "#D8B6FF",
        textColor: "#3F116B",
      };
    }
  };

  const onPressReminder = () => {
    AsyncStorage.setItem("@firsttime", JSON.stringify(true));
    navigation.navigate("Settings", { dailyEnablefromHome: true });
  };

  const getSizes = () => {
    if (Platform.isPad) {
      return { bottom: -80, size: 200 };
    } else {
      if (height > 700) {
        return { bottom: -40, size: 90 };
      } else {
        return { bottom: -40, size: 80 };
      }
    }
  };

  let { title, background, background_mt, sun, color } = getAssets();
  let { frame_top, frame_bottom } = getFrameAsset();
  let { daily_bell, bgColor, textColor } = getBellAssets();

  return (
    <View style={[styles.container, { backgroundColor: color }]}>
      <FocusAwareStatusBar barStyle="light-content" />
      <ImageBackground
        source={background}
        resizeMode="stretch"
        style={styles.bg}
      >
        <View style={styles.header}>
          <Text
            style={{
              fontSize: 30,
              paddingTop: 40,
              color: "white",
              fontWeight: "bold",
              fontFamily: "Rufina-Bold",
            }}
          >
            {title}
          </Text>
          <TouchableOpacity
            style={styles.settings}
            onPress={() => navigation.navigate("Settings")}
            hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
          >
            <MaterialCommunityIcons name="cog" color="#FFCA9C" size={26} />
          </TouchableOpacity>
        </View>
        <View style={styles.introContainer}>
          <Image
            source={frame_top}
            style={Platform.isPad ? styles.frame_pad : styles.frame}
          />
          <Text
            numberOfLines={isIphoneX() ? 9 : 7}
            style={[
              styles.content,
              { maxHeight: height / 3, flexWrap: "wrap", ellipsizeMode: "end" },
            ]}
          >
            {hadith?.content == null ? "Loading..." : hadith.content}
          </Text>
          <TouchableOpacity
            style={styles.btnReadMore}
            hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.txtReadMore}>Read More</Text>
          </TouchableOpacity>
          <Image
            source={frame_bottom}
            style={Platform.isPad ? styles.frame_pad : styles.frame}
          />
        </View>
        <View style={styles.iconsContainer}>
          <Image
            source={sun}
            resizeMode="contain"
            style={[
              title === "Good afternoon!"
                ? { marginBottom: getSizes().bottom }
                : { marginBottom: 0 },
              { width: getSizes().size, height: getSizes().size },
            ]}
          />
          <Image
            source={background_mt}
            style={{ width: width, height: height / 3 }}
            resizeMode="cover"
          />
        </View>
        {showYellow && (
          <View style={styles.bellContainer}>
            <TouchableOpacity
              onPress={() => onPressReminder()}
              style={[
                styles.bellCanvas,
                { backgroundColor: bgColor },
                Platform.isPad
                  ? { width: width / 2 - 50, height: 50 }
                  : { width: width - 50 },
              ]}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontFamily: "Lora-Regular",
                  color: textColor,
                }}
              >
                Send me a daily hadith
              </Text>
              <Image
                source={daily_bell}
                style={{
                  width: 18,
                  height: 18,
                  position: "absolute",
                  right: 12,
                }}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>
        )}
        {isModalVisible && (
          <ReadMoreModal
            isShow={isModalVisible}
            hadith={hadith}
            dynamicColor={true}
            closeModal={closeModal}
            onPressReadInBook={onPressReadInBook}
          />
        )}
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  bg: {
    flex: 1,
    alignItems: "center",
  },
  header: {
    width: "100%",
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 100,
    marginTop: getStatusBarHeight(),
  },
  settings: {
    position: "absolute",
    right: 25,
    top: 25,
  },
  introContainer: {
    zIndex: 100,
    width: "80%",
    alignItems: "center",
  },
  iconsContainer: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    margin: -120,
  },
  bellContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    bottom: 10,
    position: "absolute",
  },
  bellCanvas: {
    height: 40,
    backgroundColor: "#FDB270",
    borderRadius: 9,
    paddingHorizontal: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  btnReadMore: {
    marginTop: 10,
    marginBottom: 12,
    paddingVertical: 4,
    paddingHorizontal: 16,
    borderRadius: 9,
    backgroundColor: "rgba(1,1,1,.18)",
  },
  txtReadMore: {
    fontSize: 15,
    color: "white",
    fontFamily: "Rufina-Regular",
  },
  content: {
    fontSize: 20,
    color: "white",
    textAlign: "center",
    fontFamily: "Lora-Regular",
  },
  frame: {
    width: "10%",
    height: "10%",
    resizeMode: "contain",
    marginBottom: 10,
  },
  frame_pad: {
    width: 32,
    height: 32,
    resizeMode: "contain",
    marginBottom: 10,
  },
});

export default Home;
