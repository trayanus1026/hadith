import React, {
  useRef,
  useState,
  useMemo,
  useEffect,
  useContext,
  useCallback,
} from "react";
import {
  Button,
  View,
  Text,
  TextInput,
  SafeAreaView,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActionSheetIOS,
  Platform,
  Share,
  Image,
  Animated,
  StyleSheet,
} from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import AsyncStorage from "@react-native-community/async-storage";
import rnTextSize, { TSFontSpecs } from "react-native-text-size";
import {
  TapGestureHandler,
  PanGestureHandler,
  State,
} from "react-native-gesture-handler";
import {
  getStatusBarHeight,
  getBottomSpace,
} from "react-native-iphone-screen-helper";
import {
  arrBookNames,
  checkFav,
  removeFav,
  checkBookmark,
  removeBookmark,
  defaultBookFontSize,
  requestReviewFromFavAmount,
  requestReviewFromReadedHadith,
  exceptionHadiths,
} from "../utils";
import {
  arrPurchaseBookNames,
  IAP,
  FULL_IAPS_PACK,
  makeAvailableBooksIDsFromIAP,
} from "../utils";
import PayWall from "../components/Paywall";
import AppContext from "../components/AppContext";
import { useIsFocused } from "@react-navigation/native";
import * as StoreReview from "react-native-store-review";
import {
  BottomSheetModal,
  BottomSheetModalProvider,
} from "@gorhom/bottom-sheet";
import { Slider } from "@miblanchard/react-native-slider";
import SliderContainer from "../components/SliderContainer";
import { NativeViewGestureHandler } from "react-native-gesture-handler";
import iconFontSize from "../images/fontsize.png";
import iconExplainHadith from "../images/icon_explain_with_question.png";
import BottomSheet from "react-native-gesture-bottom-sheet";
import { makeHadithImage } from "../utils/ImageProcess";
import Spinner from "react-native-loading-spinner-overlay";
import ExplainHadithChat from "../components/ExplainHadithChat";

import { NativeModules } from "react-native";
const { InAppUtils } = NativeModules;

const { width, height } = Dimensions.get("window");

function BookView({ navigation }) {
  const globalStore = useContext(AppContext);
  const isFocused = useIsFocused();
  const [generatingShare, setGeneratingShare] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const [showLoading, setShowLoading] = useState(false);
  const bPurchasingOrRestoring = useRef(false);

  let { bookNo, subBookNo, contentNo } = globalStore.bookInfo;
  let { book, volume, name } = globalStore.totalHadiths[bookNo].list[subBookNo];
  let totalPages = globalStore.totalHadiths[bookNo].contents[name].length;

  const [pageIdx, setPageIdx] = useState(contentNo);
  const [content, setContent] = useState({});
  const [hadith, setHadith] = useState({});

  const [compHeight, setCompHeight] = useState(400);

  const [showMenu, setShowMenu] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [footerPosY, setFooterPosY] = useState(0);
  const [footerHeight, setFooterHeight] = useState(0);

  const [bShowBothContents, setShowBothContents] = useState(
    globalStore.arabicOn
  );

  const [scrollEnabled, setScrollEnabled] = useState(false);
  const [textSize, setTextSize] = useState({ width: 0, height: 0 });

  const [englishSize, setEnglishSize] = useState({ width: 0, height: 0 });
  const [arabicSize, setArabicSize] = useState({ width: 0, height: 0 });
  const [orgEnglishSize, setOrgEnglishSize] = useState({ width: 0, height: 0 });
  const [orgArabicSize, setOrgArabicSize] = useState({ width: 0, height: 0 });
  const [showMore, setShowMore] = useState(false);

  const [toggleEnglishMore, setToggleEnglishMore] = useState(false);
  const [toggleArabicMore, setToggleArabicMore] = useState(false);

  const tapRef = useRef(null);
  const panRef = useRef(null);
  const footerRef = useRef(null);

  const bottomSheetModalRef = useRef();
  const bottomSheetModalRefForExplain = useRef();
  const [toggle, setToggle] = useState(false);

  useEffect(() => {
    async function getSize() {
      const newWidth = width - 60;
      const fontSpecs: TSFontSpecs = {
        fontFamily: "Lora-Regular",
        fontSize: defaultBookFontSize + globalStore.bookFontSize,
      };

      const size = await rnTextSize.measure({
        text: content.content,
        width: newWidth,
        ...fontSpecs,
      });

      const sizeOneLine = await rnTextSize.measure({
        text: "Test",
        width: newWidth,
        ...fontSpecs,
      });

      const sizeEnglish = await rnTextSize.measure({
        text: content.content,
        width: newWidth,
        ...fontSpecs,
      });
      const sizeArabic = await rnTextSize.measure({
        text: content.content_arabic,
        width: newWidth,
        ...fontSpecs,
      });

      let limitHeight =
        height - 240 - (getStatusBarHeight() + getBottomSpace());
      if (bShowBothContents) {
        let contentHeight = sizeEnglish.height + sizeArabic.height + 80;
        if (contentHeight > limitHeight) {
          let nDiffHeight = contentHeight - limitHeight + 120;

          contentHeight = limitHeight;
          contentHeight -= 120;

          const newEnglishHeight =
            Math.floor(
              (sizeEnglish.height - nDiffHeight / 2) / sizeOneLine.height
            ) * sizeOneLine.height;
          const newArabicHeight =
            Math.floor(
              (sizeArabic.height - nDiffHeight / 2) / sizeOneLine.height
            ) * sizeOneLine.height;

          let updatedEnglishHeight = newEnglishHeight - 80;
          let updatedArabicHeight = newArabicHeight;

          if (Platform.isPad) {
            if (updatedEnglishHeight < 300) {
              updatedArabicHeight = contentHeight - 480;
              updatedEnglishHeight = 300;
            }
            if (updatedArabicHeight < 300) {
              updatedEnglishHeight = contentHeight - 480;
              updatedArabicHeight = 300;
            }
          } else {
            if (updatedEnglishHeight < 100) {
              updatedArabicHeight = contentHeight - 280;
              updatedEnglishHeight = 100;
            }
            if (updatedArabicHeight < 100) {
              updatedEnglishHeight = contentHeight - 280;
              updatedArabicHeight = 100;
            }
          }

          setEnglishSize({
            width: sizeEnglish.width,
            height: updatedEnglishHeight,
          });
          setArabicSize({
            width: sizeArabic.width,
            height: updatedArabicHeight,
          });
          setOrgEnglishSize(sizeEnglish);
          setOrgArabicSize(sizeArabic);

          setScrollEnabled(false);
          setShowMore(true);
        } else {
          setEnglishSize(sizeEnglish);
          setArabicSize(sizeArabic);
          setOrgEnglishSize(sizeEnglish);
          setOrgArabicSize(sizeArabic);

          setScrollEnabled(false);
          setShowMore(false);
        }

        setCompHeight(contentHeight);
        let footerY =
          contentHeight +
          110 +
          getStatusBarHeight() +
          (limitHeight - contentHeight) / 2;
        setFooterPosY(footerY + 35);
      } else {
        let contentHeight = size.height + 40;
        if (contentHeight > limitHeight) {
          contentHeight = limitHeight;
          setScrollEnabled(true);
          contentHeight -= 70;
        } else {
          contentHeight += 3;
          setScrollEnabled(false);
        }

        setCompHeight(contentHeight);
        let footerY =
          contentHeight +
          110 +
          getStatusBarHeight() +
          (limitHeight - contentHeight) / 2;
        setFooterPosY(footerY + 35);
      }
    }

    getSize();

    //show menu animation
    if (showMenu) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false,
      }).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }

    //fetch content from selected book
    let curContent = globalStore.totalHadiths[bookNo].contents[name][pageIdx];
    if (curContent != null) {
      setContent(curContent);

      let curHadith = {
        volume: curContent.volume,
        book: curContent.book,
        number: curContent.number,
        content: curContent.content,
        content_arabic: curContent.content_arabic ?? "",
        bid: bookNo,
      };
      setHadith(curHadith);

      let savedData = {
        bookNo: bookNo,
        subBookNo: subBookNo,
        contentNo: pageIdx,
      };
      AsyncStorage.setItem(
        "@savedLastView" + bookNo,
        JSON.stringify(savedData)
      );
    }

    const unsubscribe = navigation.addListener("focus", () => {
      // The screen is focused
      setPageIdx(contentNo);

      //app store review
      if (curContent == null) {
        return;
      }

      if (
        requestReviewFromReadedHadith(
          globalStore.readedHadiths,
          {
            volume: curContent.volume,
            book: curContent.book,
            number: curContent.number,
            content: curContent.content,
            bid: bookNo,
          },
          globalStore.setReadedHadiths
        )
      ) {
        StoreReview.requestReview();
      }
    });

    // Return the function to unsubscribe from the event so it gets removed on unmount
    return unsubscribe;
  }, [
    showMenu,
    pageIdx,
    content,
    isFocused,
    navigation,
    globalStore.bookFontSize,
    bShowBothContents,
  ]);

  const boxInterpolation = fadeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["rgb(255, 244, 237)", "rgb(244, 226, 215)"],
  });

  const animatedStyle = {
    backgroundColor: boxInterpolation,
  };

  const handlePanGesture = async (evt) => {
    const { nativeEvent } = evt;
    if (
      nativeEvent.state == State.END &&
      nativeEvent.translationY > -130 &&
      nativeEvent.translationY < 130
    ) {
      let curContent = globalStore.totalHadiths[bookNo].contents[name][pageIdx];
      if (curContent != null) {
        setContent(curContent);

        let curHadith = {
          volume: curContent.volume,
          book: curContent.book,
          number: curContent.number,
          content: curContent.content,
          content_arabic: curContent.content_arabic ?? "",
          bid: bookNo,
        };
        setHadith(curHadith);

        let savedData = {
          bookNo: bookNo,
          subBookNo: subBookNo,
          contentNo: pageIdx,
        };
        AsyncStorage.setItem(
          "@savedLastView" + bookNo,
          JSON.stringify(savedData)
        );
        setToggleArabicMore(false);
        setToggleEnglishMore(false);
      }

      if (nativeEvent.velocityX > 0) {
        console.log("Swipe right", pageIdx);
        if (pageIdx >= 0) {
          if (pageIdx === 0) {
            navigation.navigate("BookVolume");
          } else {
            setPageIdx(pageIdx - 1);
          }

          //app store review
          if (
            requestReviewFromReadedHadith(
              globalStore.readedHadiths,
              {
                volume: curContent.volume,
                book: curContent.book,
                number: curContent.number - 1,
                content: curContent.content,
                bid: bookNo,
              },
              globalStore.setReadedHadiths
            )
          ) {
            StoreReview.requestReview();
          }
        } else {
          //go to next book
          if (subBookNo - 1 < 0) {
            return;
          }

          let { book, volume, name } =
            globalStore.totalHadiths[bookNo].list[subBookNo - 1];
          let prevBookTotalPages =
            globalStore.totalHadiths[bookNo].contents[name].length;
          //globalStore.setBookInfo({bookNo: bookNo, subBookNo: subBookNo - 1, contentNo: prevBookTotalPages - 1})
          globalStore.setBookInfo({
            bookNo: bookNo,
            subBookNo: subBookNo,
            contentNo: 0,
          });

          navigation.navigate("BookVolume");
        }
      } else {
        console.log("Swipe left");
        if (pageIdx < totalPages - 1) {
          setPageIdx(pageIdx + 1);

          //app store review
          if (
            requestReviewFromReadedHadith(
              globalStore.readedHadiths,
              {
                volume: curContent.volume,
                book: curContent.book,
                number: curContent.number + 1,
                content: curContent.content,
                bid: bookNo,
              },
              globalStore.setReadedHadiths
            )
          ) {
            StoreReview.requestReview();
          }
        } else {
          //go to next book
          if (subBookNo + 1 >= globalStore.totalHadiths[bookNo].list.length) {
            return;
          }

          globalStore.setBookInfo({
            bookNo: bookNo,
            subBookNo: subBookNo + 1,
            contentNo: 0,
          });

          navigation.navigate("BookVolume");
        }
      }
    }
  };

  const handleBack = () => {
    if (!showMenu) {
      return;
    }

    let savedData = {
      bookNo: bookNo,
      subBookNo: subBookNo,
      contentNo: pageIdx,
    };
    AsyncStorage.setItem("@savedLastView" + bookNo, JSON.stringify(savedData));

    navigation.popToTop();
  };

  const handleSearch = () => {
    if (!showMenu) {
      return;
    }
  };

  const handleMenu = () => {
    if (!showMenu) {
      return;
    }

    navigation.navigate("BookMenu");
  };

  const handleTapGesture = ({ nativeEvent }) => {
    if (nativeEvent.oldState === State.ACTIVE) {
      if (toggle) {
        setToggle(false);
        return;
      }

      let marginStep = (width - 250) / 2.0;
      if (
        nativeEvent.absoluteY >= footerPosY &&
        nativeEvent.absoluteY <= footerPosY + 50 &&
        nativeEvent.absoluteX >= marginStep &&
        nativeEvent.absoluteX <= width - marginStep
      ) {
        return;
      }

      setShowMenu(!showMenu);
    }
  };

  const handleShare = (e) => {
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title: "Which option do you want for sharing hadith?",
        options: ["Text", "Image", "Cancel"],
        destructiveButtonIndex: 2,
        cancelButtonIndex: 2,
        anchor: Number(e.nativeEvent.target),
      },
      (buttonIndex) => {
        if (buttonIndex === 2) {
          // cancel action
        } else if (buttonIndex === 0) {
          shareInText();
        } else if (buttonIndex === 1) {
          shareInImage();
        }
      }
    );
  };

  const shareInText = async () => {
    let bookTitle = arrBookNames[hadith.bid];
    let shareMsg = `${bookTitle}\nBk ${hadith.book}.${hadith.number}\n${hadith.content}`;

    try {
      const result = await Share.share({
        subject: "",
        message: shareMsg,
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

  const shareInImage = () => {
    let bookTitle = arrBookNames[hadith.bid];
    let fullIndex = `${bookTitle}, Bk ${hadith.book}.${hadith.number}`;

    setGeneratingShare(true);
    setTimeout(() => {
      makeHadithImage(fullIndex, hadith.content)
        .then((finalImage) => {
          setGeneratingShare(false);

          setTimeout(async () => {
            try {
              const result = await Share.share({
                subject: fullIndex,
                url: finalImage,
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
          }, 300);
        })
        .catch((err) => {
          Alert.alert("Error", "Failed to share image!");
        });
    }, 300);
  };

  const handleTweet = () => {
    setTimeout(() => {
      while (true) {
        //generate random hadith
        let subBookRandom = Math.floor(
          Math.random() * globalStore.totalHadiths[bookNo].list.length
        );

        let { book, volume, name } =
          globalStore.totalHadiths[bookNo].list[subBookRandom];
        let randomPageIdx = Math.floor(
          Math.random() * globalStore.totalHadiths[bookNo].contents[name].length
        );

        const randomHadithResult =
          globalStore.totalHadiths[bookNo].contents[name][randomPageIdx];
        const strHadithID = `${bookNo}.${randomHadithResult.book}.${randomHadithResult.number}`;
        if (exceptionHadiths.indexOf(strHadithID) == -1) {
          globalStore.setBookInfo({
            bookNo: bookNo,
            subBookNo: subBookRandom,
            contentNo: randomPageIdx,
          });
          setPageIdx(randomPageIdx);

          break;
        }
      }
    }, 300);
  };

  const handleFav = () => {
    globalStore.setFavHadiths((prevState) => {
      let newState = [];
      if (checkFav(prevState, hadith)) {
        newState = removeFav(prevState, hadith);
      } else {
        newState = [hadith, ...prevState];

        if (
          requestReviewFromFavAmount(
            globalStore.favCounter,
            hadith,
            globalStore.setFavCounter
          )
        ) {
          StoreReview.requestReview();
        }
      }

      AsyncStorage.setItem("@favorites", JSON.stringify(newState));

      return newState;
    });
  };

  const handleBookmark = () => {
    if (!showMenu) {
      return;
    }

    globalStore.setBookmarkHadiths((prevState) => {
      let newState = [];
      if (checkBookmark(prevState, hadith)) {
        newState = removeBookmark(prevState, hadith);
      } else {
        newState = [hadith, ...prevState];
      }

      AsyncStorage.setItem("@bookmarks", JSON.stringify(newState));

      return newState;
    });
  };

  const handleShowContentsBoth = async () => {
    setShowBothContents(!bShowBothContents);
    globalStore.setArabicOn(!bShowBothContents);
    AsyncStorage.setItem("@arabictoggle", JSON.stringify(!bShowBothContents));
  };

  // callbacks
  const handleFontSizeModal = () => {
    if (!showMenu) {
      return;
    }
    setToggle(true);
    bottomSheetModalRef.current.show();
  };

  const goExplainHadithChat = () => {
    setShowMenu(!showMenu);

    if (
      globalStore.firstTimeExplainHadith ||
      globalStore.availableExplainHadith
    ) {
      setToggle(true);
      bottomSheetModalRefForExplain.current.show();
    } else {
      setTimeout(() => setModalVisible(true), 300);
    }
  };

  const callbackPurchaseBook = (bPurchaseAll = false) => {
    setModalVisible(false);

    setTimeout(() => {
      purchaseBooks(-1, IAP.ALL_BOOKS);
    }, 300);
  };

  const purchaseBooks = (nBookIdx, strPurchaseID) => {
    bPurchasingOrRestoring.current = true;
    setShowLoading(true);

    InAppUtils.canMakePayments((canMakePayments) => {
      if (!canMakePayments) {
        setShowLoading(false);
        Alert.alert(
          "Not Allowed",
          "This device is not allowed to make purchases. Please check restrictions on device"
        );
      } else {
        InAppUtils.loadProducts(FULL_IAPS_PACK, (error, products) => {
          if (error) {
            setShowLoading(false);
            Alert.alert("Error", "Failed to load products. Please try again!");
          } else {
            let bProductFound = false;
            products.forEach((purchase) => {
              if (purchase.identifier == strPurchaseID) {
                bProductFound = true;
              }
            });

            if (bProductFound) {
              //purchase product
              InAppUtils.purchaseProduct(strPurchaseID, (error, response) => {
                // NOTE for v3.0: User can cancel the payment which will be available as error object here.
                setShowLoading(false);

                if (response && response.productIdentifier) {
                  //unlock store here.
                  if (nBookIdx == -1) {
                    Alert.alert(
                      "Success",
                      "All books are now available to you!"
                    );
                    updateAvailableBookIDs([
                      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13,
                    ]);

                    AsyncStorage.setItem(
                      "@availableexplainhadith",
                      JSON.stringify(true)
                    );
                    globalStore.setAvailableExplainHadith(true);
                  } else {
                    updateAvailableBookIDs([nBookIdx]);

                    globalStore.setBookInfo({
                      bookNo: nBookIdx,
                      subBookNo: 0,
                      contentNo: 0,
                    });
                    navigation.navigate("BookTitle");
                  }
                } else {
                  Alert.alert("Error", "Failed to purchase. Please try again!");
                }
              });
            } else {
              setShowLoading(false);
              Alert.alert(
                "Error",
                "Failed to load selected product. Please try again!"
              );
            }
          }
        });
      }
    });
  };

  const callbackRestorePurchase = () => {
    setModalVisible(false);

    setTimeout(() => {
      restorePurchase();
    }, 300);
  };

  const restorePurchase = () => {
    bPurchasingOrRestoring.current = false;
    setShowLoading(true);

    InAppUtils.restorePurchases((error, response) => {
      setShowLoading(false);

      if (error) {
        Alert.alert("Error", "Could not connect to itunes store.");
      } else {
        if (response.length === 0) {
          Alert.alert(
            "No Purchases",
            "We didn't find any purchases to restore."
          );
          return;
        }

        let purchasedBookIDs = [];
        response.forEach((purchase) => {
          purchasedBookIDs = makeAvailableBooksIDsFromIAP(
            purchase.productIdentifier,
            purchasedBookIDs
          );

          if (purchase.productIdentifier === IAP.ALL_BOOKS) {
            AsyncStorage.setItem(
              "@availableexplainhadith",
              JSON.stringify(true)
            );
            globalStore.setAvailableExplainHadith(true);
          }
        });
        updateAvailableBookIDs(purchasedBookIDs);

        Alert.alert("Success", "Restored all your purchases successfully!");
      }
    });
  };

  const updateAvailableBookIDs = async (bookIDs) => {
    const uniqueIDs = Array.from(
      new Set([...globalStore.availableBookIDs, ...bookIDs])
    );
    const finalIDs = uniqueIDs.sort((a, b) => a - b);

    globalStore.setAvailableBookIDs(finalIDs);
    AsyncStorage.setItem("@availablebookids", JSON.stringify(finalIDs));
  };

  const closeExplainHadithChat = () => {
    setToggle(false);
    bottomSheetModalRefForExplain.current.close();
  };

  const readMoreHadith = (isEnglish = true) => {
    setShowMenu(!showMenu);

    if (isEnglish) {
      setToggleEnglishMore(!toggleEnglishMore);
    } else {
      setToggleArabicMore(!toggleArabicMore);
    }
  };

  const makeContents = () => {
    const contents = bShowBothContents ? (
      <ScrollView scrollEnabled={toggleArabicMore || toggleEnglishMore}>
        <ScrollView
          style={{
            height: toggleArabicMore ? orgArabicSize.height : arabicSize.height,
          }}
          scrollEnabled={false}
          scrollIndicatorInsets={{ top: 0, left: 0, bottom: 0, right: -5 }}
        >
          <Text
            style={[
              styles.text,
              {
                textAlign: "right",
                fontSize: defaultBookFontSize + globalStore.bookFontSize,
              },
            ]}
          >
            {content.content_arabic}
          </Text>
        </ScrollView>
        {showMore && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "flex-end",
              marginTop: 20,
            }}
          >
            <TouchableOpacity
              style={[
                styles.btnReadMore,
                { backgroundColor: "rgba(195, 89, 96, 0.22)" },
              ]}
              hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
              onPress={() => readMoreHadith(false)}
            >
              <Text style={styles.txtReadMore}>
                {toggleArabicMore ? "less" : "..."}
              </Text>
            </TouchableOpacity>
          </View>
        )}
        <ScrollView
          style={{
            marginTop: 40,
            height: toggleEnglishMore
              ? orgEnglishSize.height
              : englishSize.height,
          }}
          scrollEnabled={false}
          scrollIndicatorInsets={{ top: 0, left: 0, bottom: 0, right: -5 }}
        >
          <Text
            style={[
              styles.text,
              { fontSize: defaultBookFontSize + globalStore.bookFontSize },
            ]}
          >
            {content.content}
          </Text>
        </ScrollView>
        {showMore && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "flex-start",
              marginTop: 20,
            }}
          >
            <TouchableOpacity
              style={[
                styles.btnReadMore,
                { backgroundColor: "rgba(195, 89, 96, 0.22)" },
              ]}
              hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
              onPress={readMoreHadith}
            >
              <Text style={styles.txtReadMore}>
                {toggleEnglishMore ? "less" : "..."}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    ) : (
      <ScrollView
        scrollEnabled={scrollEnabled}
        scrollIndicatorInsets={{ top: 0, left: 0, bottom: 0, right: -5 }}
      >
        <Text
          style={[
            styles.text,
            { fontSize: defaultBookFontSize + globalStore.bookFontSize },
          ]}
        >
          {content.content}
        </Text>
      </ScrollView>
    );

    return (
      <View style={[styles.realContent, { height: compHeight + 70 }]}>
        {contents}
        <TouchableOpacity
          onPress={goExplainHadithChat}
          style={{
            paddingHorizontal: 20,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            borderWidth: 1,
            borderColor: "#F2D2CE",
            height: 50,
            borderRadius: 9,
            marginTop: 20,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              color: "#7A274C",
              fontFamily: "Lora-Regular",
            }}
          >
            Explain the hadith
          </Text>
          <Image source={iconExplainHadith} style={{ width: 24, height: 24 }} />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <BottomSheetModalProvider>
      <Spinner
        visible={generatingShare}
        textContent="Generating..."
        textStyle={styles.spinnerTextStyle}
      />
      <Spinner
        visible={showLoading}
        textContent={
          bPurchasingOrRestoring.current
            ? "Purchasing..."
            : "Restoring purchases..."
        }
        textStyle={styles.spinnerTextStyle}
      />
      <Animated.View style={{ ...styles.container, ...animatedStyle }}>
        <Animated.View style={[styles.topNavAnimated, { opacity: fadeAnim }]}>
          <View style={styles.topNav}>
            <TouchableOpacity
              onPress={handleBack}
              hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
            >
              <MaterialCommunityIcons
                name="chevron-left"
                color="#A91F5B"
                size={32}
              />
            </TouchableOpacity>
            <View>
              <View style={{ width: width - 180 }}>
                <Text style={[styles.navText, { fontSize: 15 }]}>
                  Bk. {book}/{content.book}.{content.number}
                </Text>
              </View>
              <View style={{ width: width - 160 }}>
                <Text style={styles.navText}>{arrBookNames[bookNo]}</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={handleFontSizeModal}
              hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
            >
              <Image
                source={iconFontSize}
                resizeMode="contain"
                style={{ width: 32, height: 32 }}
              />
            </TouchableOpacity>

            <BottomSheet
              draggable={false}
              hasDraggableIcon
              ref={bottomSheetModalRef}
              height={240}
            >
              <View style={styles.contentContainer}>
                <View style={{ width: 32, height: 32 }}>
                  <MaterialCommunityIcons
                    style={{ top: 8, left: 8 }}
                    name="format-color-text"
                    color="#A91F5B"
                    size={16}
                  />
                </View>
                <SliderContainer
                  caption="<Slider/> with track marks"
                  sliderValue={[globalStore.bookFontSize]}
                  trackMarks={[1, 2, 3, 4, 5, 6, 7, 8]}
                >
                  <Slider
                    animateTransitions
                    maximumTrackTintColor="#d3d3d3"
                    maximumValue={8}
                    minimumTrackTintColor="#A91F5B"
                    minimumValue={0}
                    step={1}
                    thumbTintColor="#A91F5B"
                  />
                </SliderContainer>
                <View style={{ width: 32, height: 32 }}>
                  <MaterialCommunityIcons
                    name="format-color-text"
                    color="#A91F5B"
                    size={32}
                  />
                </View>
              </View>
            </BottomSheet>
            {/*
            <TouchableOpacity
              onPress={handleSearch}
              hitSlop={{top: 25, left: 25, right: 25, bottom: 25}}>
              <MaterialCommunityIcons name="magnify" color='#A91F5B' style={{opacity: 0}} size={24} />
            </TouchableOpacity>
            */}
          </View>
        </Animated.View>
        <TapGestureHandler
          ref={panRef}
          onHandlerStateChange={handleTapGesture}
          waitFor={panRef}
        >
          <PanGestureHandler
            ref={panRef}
            onHandlerStateChange={handlePanGesture}
          >
            <View style={[styles.content, { zIndex: showMenu ? 0 : 1000 }]}>
              <Text style={styles.title}>
                {content.book}.{content.number}
              </Text>
              {makeContents()}
              <View style={styles.footer}>
                <View style={styles.subfooter} ref={footerRef}>
                  <TouchableOpacity
                    onPress={handleShare}
                    hitSlop={{ top: 9, left: 9, right: 9, bottom: 9 }}
                  >
                    <MaterialCommunityIcons
                      name="share-variant"
                      color="#A91F5B"
                      size={32}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleFav}
                    style={{ marginLeft: 50, marginRight: 45 }}
                    hitSlop={{ top: 9, left: 9, right: 9, bottom: 9 }}
                  >
                    <MaterialCommunityIcons
                      name={
                        checkFav(globalStore.favHadiths, hadith)
                          ? "heart"
                          : "heart-outline"
                      }
                      color="#A91F5B"
                      size={32}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleShowContentsBoth}
                    hitSlop={{ top: 9, left: 9, right: 9, bottom: 9 }}
                  >
                    <View
                      style={{
                        width: 40,
                        height: 26,
                        borderRadius: 6,
                        backgroundColor: bShowBothContents
                          ? "#A91F5B"
                          : "#E9C4BD",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text
                        style={{
                          color: "white",
                          fontSize: 15,
                          fontFamily: "Lora-Regular",
                          marginBottom: 4,
                        }}
                      >
                        عربي
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </PanGestureHandler>
        </TapGestureHandler>
        <Animated.View
          style={[styles.bottomNavAnimated, { opacity: fadeAnim }]}
        >
          <View style={styles.bottomNav}>
            <TouchableOpacity
              onPress={handleMenu}
              hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
            >
              <MaterialCommunityIcons name="menu" color="#A91F5B" size={24} />
            </TouchableOpacity>
            <View
              style={{
                width: width - 180,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <TouchableOpacity
                onPress={handleTweet}
                hitSlop={{ top: 9, left: 9, right: 9, bottom: 9 }}
              >
                <MaterialCommunityIcons
                  name="repeat"
                  color="#A91F5B"
                  size={24}
                />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              onPress={handleBookmark}
              hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
            >
              <MaterialCommunityIcons
                name={
                  checkBookmark(globalStore.bookmarkHadiths, hadith)
                    ? "bookmark"
                    : "bookmark-outline"
                }
                color="#A91F5B"
                size={24}
              />
            </TouchableOpacity>
          </View>
        </Animated.View>
        <BottomSheet
          draggable={false}
          ref={bottomSheetModalRefForExplain}
          height={height * 0.8}
        >
          <ExplainHadithChat
            startQuestion={"Explain the hadith"}
            hadith={content}
            onCloseBottomSheet={closeExplainHadithChat}
          />
        </BottomSheet>
      </Animated.View>
      {isModalVisible && (
        <PayWall
          isModalVisible={isModalVisible}
          setModalVisible={setModalVisible}
          title={""}
          purchaseBook={callbackPurchaseBook}
          onlyAllPurchase={true}
          restorePurchase={callbackRestorePurchase}
        />
      )}
    </BottomSheetModalProvider>
  );
}

const styles = StyleSheet.create({
  spinnerTextStyle: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
    fontFamily: "Lora-Regular",
    fontSize: 20,
    marginBottom: 40,
  },
  container: {
    flex: 1,
    backgroundColor: "#F4E2D7",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "#FFF4ED",
  },
  realContent: {
    marginLeft: 30,
    marginRight: 30,
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomColor: "#E9CFC0",
    borderBottomWidth: 1,
    borderTopColor: "#E9CFC0",
    borderTopWidth: 1,
    justifyContent: "center",
  },
  title: {
    paddingTop: 12,
    height: 50,
    textAlign: "center",
    fontSize: 24,
    color: "#7A274C",
    fontFamily: "Lora-Regular",
  },
  text: {
    color: "#7A274C",
    fontFamily: "Lora-Regular",
  },
  footer: {
    height: 50,
    width: "100%",
  },
  subfooter: {
    marginLeft: 40,
    marginRight: 40,
    justifyContent: "center",
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
  },
  topNavAnimated: {
    zIndex: 999,
    height: 60,
    marginTop: getStatusBarHeight(),
  },
  topNav: {
    height: 60,
    backgroundColor: "#F4E2D7",
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-around",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 2,
    shadowOffset: { width: 1, height: 4 },
  },
  bottomNavAnimated: {
    zIndex: 999,
    height: 60,
    marginBottom: getBottomSpace(),
  },
  bottomNav: {
    height: 60,
    backgroundColor: "#F4E2D7",
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-around",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 2,
    shadowOffset: { width: 1, height: -4 },
  },
  navText: {
    fontSize: 20,
    color: "#7A274C",
    fontFamily: "Lora-Regular",
    textAlign: "center",
  },
  contentContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  btnReadMore: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    height: 26,
    borderRadius: 8,
  },
  txtReadMore: {
    color: "#7A274C",
    fontSize: 15,
    fontFamily: "Lora-Regular",
  },
  spinnerTextStyle: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
    fontFamily: "Lora-Regular",
    fontSize: 20,
    marginBottom: 40,
  },
});

export default BookView;
