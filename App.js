import React, { useState, useEffect } from "react";
import { Text, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createMaterialBottomTabNavigator } from "@react-navigation/material-bottom-tabs";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AppContext from "./src/components/AppContext";
import AsyncStorage from "@react-native-community/async-storage";

import HaidthNavigatorScreen from "./src/navigator";
import { makeDaiyHadiths } from "./src/utils";

import hadiths from "./src/data/daily.json";
import bukharis from "./src/data/bukhari.json";
import muslims from "./src/data/muslim.json";
import dawoods from "./src/data/dawood.json";
import tirmidhis from "./src/data/tirmidhi.json";
import nasais from "./src/data/nasai.json";
import majahs from "./src/data/majah.json";

//new books
import adabs from "./src/data/adab.json";
import fortys from "./src/data/forty.json";
import ahmads from "./src/data/bukhari.json";
import bulughs from "./src/data/bulugh.json";
import maliks from "./src/data/malik.json";
import mishkats from "./src/data/mishkat.json";
import riyadussalihins from "./src/data/riyadussalihin.json";
import shamails from "./src/data/shamail.json";

export default function App() {
  const [dailyHadiths, setDailyHadiths] = useState([]);
  const [totalHadiths, setTotalHadiths] = useState([]);
  const [readedHadiths, setReadedHadiths] = useState([]);
  const [favCounter, setFavCounter] = useState([]);

  const [bookInfo, setBookInfo] = useState({
    bookNo: -1,
    subBookNo: -1,
    contentNo: -1,
  });
  //bookNo: Book No in read tab, subBookNo: Book No in selected book, contentNo: content no in book

  const [arabicOn, setArabicOn] = useState(true);
  const [autoSuggest, setAutoSuggest] = useState(true);
  const [bookFontSize, setBookFontSize] = useState(0);
  const [favHadiths, setFavHadiths] = useState([]);
  const [bookmarkHadiths, setBookmarkHadiths] = useState([]);
  const [availableBookIDs, setAvailableBookIDs] = useState([]);
  const [availableExplainHadith, setAvailableExplainHadith] = useState(false);
  const [firstTimeExplainHadith, setFirstTimeExplainHadith] = useState(true);
  const [appInstalledDate, setAppInstalledDate] = useState("");
  const [nChatGPTCalls, setChatGPTCalls] = useState(0);
  const [deepLinking, setDeepLinking] = useState("");

  const userSettings = {
    arabicOn,
    setArabicOn,
    autoSuggest,
    setAutoSuggest,
    dailyHadiths,
    totalHadiths,
    bookInfo,
    setBookInfo,
    deepLinking,
    setDeepLinking,
    nChatGPTCalls,
    setChatGPTCalls,
    favHadiths,
    setFavHadiths,
    bookmarkHadiths,
    setBookmarkHadiths,
    readedHadiths,
    setReadedHadiths,
    favCounter,
    setFavCounter,
    bookFontSize,
    setBookFontSize,
    availableBookIDs,
    setAvailableBookIDs,
    availableExplainHadith,
    setAvailableExplainHadith,
    firstTimeExplainHadith,
    setFirstTimeExplainHadith,
    appInstalledDate,
    setAppInstalledDate,
  };

  useEffect(() => {
    async function fetchFavorites() {
      const value = await AsyncStorage.getItem("@favorites");
      const arrayData = JSON.parse(value);
      if (arrayData == null) {
        setFavHadiths([]);
      } else {
        setFavHadiths(arrayData);
      }
    }

    async function fetchBookmarks() {
      const value = await AsyncStorage.getItem("@bookmarks");
      const arrayData = JSON.parse(value);
      if (arrayData == null) {
        setBookmarkHadiths([]);
      } else {
        setBookmarkHadiths(arrayData);
      }
    }

    async function fetchReadedHadiths() {
      const value = await AsyncStorage.getItem("@readedhadith");
      const arrayData = JSON.parse(value);
      if (arrayData == null) {
        setReadedHadiths([]);
      } else {
        setReadedHadiths(arrayData);
      }
    }

    async function fetchFavCounter() {
      const value = await AsyncStorage.getItem("@favcounter");
      const arrayData = JSON.parse(value);
      if (arrayData == null) {
        setFavCounter([]);
      } else {
        setFavCounter(arrayData);
      }
    }

    async function fetchBookFontSize() {
      const value = await AsyncStorage.getItem("@hadithfontsize");
      const nFontSize = JSON.parse(value);
      if (nFontSize == null) {
        setBookFontSize(3);
      } else {
        setBookFontSize(parseInt(nFontSize, 10));
      }
    }

    async function fetchAvailableBookIDs() {
      const value = await AsyncStorage.getItem("@availablebookids");
      const arrayData = JSON.parse(value);
      if (arrayData == null) {
        setAvailableBookIDs([0].sort((a, b) => a - b));
      } else {
        setAvailableBookIDs(arrayData);
      }
    }

    async function fetchAvailableExplainHadith() {
      const value = await AsyncStorage.getItem("@availableexplainhadith");
      const bAvailable = JSON.parse(value);
      if (bAvailable == null) {
        setAvailableExplainHadith(false);
      } else {
        setAvailableExplainHadith(bAvailable);
      }
    }

    async function fetchFirstTimeExplainHadith() {
      const todayDate = new Date().getTime();

      const value = await AsyncStorage.getItem("@trailexplainhadith");
      const savedDate = JSON.parse(value);

      if (savedDate == null) {
        setFirstTimeExplainHadith(true);
        AsyncStorage.setItem("@trailexplainhadith", JSON.stringify(todayDate));
      } else {
        var msDiff = todayDate - savedDate;
        var hours = Math.floor(msDiff / (1000 * 60 * 60));
        setFirstTimeExplainHadith(hours < 24 ? true : false);
      }
    }

    async function fetchArabicToggleInfo() {
      const value = await AsyncStorage.getItem("@arabictoggle");
      const bToggle = JSON.parse(value);
      if (bToggle == null) {
        AsyncStorage.setItem("@arabictoggle", JSON.stringify(true));
        setArabicOn(true);
      } else {
        setArabicOn(bToggle);
      }
    }

    async function fetchAutosuggestionInfo() {
      const value = await AsyncStorage.getItem("@autosuggest");
      const bToggle = JSON.parse(value);
      if (bToggle == null) {
        AsyncStorage.setItem("@autosuggest", JSON.stringify(true));
        setAutoSuggest(true);
      } else {
        setAutoSuggest(bToggle);
      }
    }

    async function fetchInstalledDate() {
      const today = new Date();
      const strDate = `/${today.getMonth() + 1}/${today.getDate()}`;
      const installedDate = await AsyncStorage.getItem("@appinstalleddate");
      const valueDate = JSON.parse(installedDate);
      if (valueDate == null) {
        AsyncStorage.setItem("@appinstalleddate", JSON.stringify(strDate));
        setAppInstalledDate(strDate);
      } else {
        setAppInstalledDate(valueDate);
      }
    }

    async function fetchChatGPTAPICalls() {
      const value = await AsyncStorage.getItem("@chatgptcalls");
      const nAmount = JSON.parse(value);
      if (nAmount == null) {
        AsyncStorage.setItem("@chatgptcalls", JSON.stringify(0));
        setChatGPTCalls(0);
      } else {
        setChatGPTCalls(nAmount);
      }
    }

    fetchInstalledDate();
    fetchBookFontSize();
    fetchFavorites();
    fetchBookmarks();
    fetchReadedHadiths();
    fetchFavCounter();
    fetchAvailableExplainHadith();
    fetchFirstTimeExplainHadith();
    fetchAvailableBookIDs();
    fetchArabicToggleInfo();
    fetchAutosuggestionInfo();
    fetchChatGPTAPICalls();

    setDailyHadiths(hadiths);
    setTotalHadiths([
      bukharis,
      muslims,
      dawoods,
      tirmidhis,
      nasais,
      majahs,
      ahmads,
      fortys,
      riyadussalihins,
      maliks,
      mishkats,
      adabs,
      shamails,
      bulughs,
    ]);
  }, []);

  const linking = {
    // Prefixes accepted by the navigation container, should match the added schemes
    prefixes: ["thedailyhadith://"],
    // Route config to map uri paths to screens
    config: {
      // Initial route name to be added to the stack before any further navigation,
      // should match one of the available screens
      initialRouteName: "Main",
      screens: {
        // thedailyhadith://home -> HomeScreen
        Main: "main/:linkType",
      },
    },
  };

  return (
    <AppContext.Provider value={userSettings}>
      <SafeAreaProvider>
        <NavigationContainer linking={linking}>
          <HaidthNavigatorScreen />
        </NavigationContainer>
      </SafeAreaProvider>
    </AppContext.Provider>
  );
}
