import { 
  Alert,
  Image } from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import Marker, { Position, ImageFormat } from 'react-native-image-marker';
import ImageResizer from 'react-native-image-resizer';
import rnTextSize, { TSFontSpecs, TSMeasureResult } from 'react-native-text-size';
import RNPhotoManipulator from 'react-native-photo-manipulator';

import morning_frame_top from '../images/generation/social_morning_frame_top.png';
import morning_frame_left from '../images/generation/social_morning_frame_left.png';
import morning_frame_right from '../images/generation/social_morning_frame_right.png';

import afternoon_frame_top from '../images/generation/social_afternoon_frame_top.png';
import afternoon_frame_left from '../images/generation/social_afternoon_frame_left.png';
import afternoon_frame_right from '../images/generation/social_afternoon_frame_right.png';

import evening_frame_top from '../images/generation/social_evening_frame_top.png';
import evening_frame_left from '../images/generation/social_evening_frame_left.png';
import evening_frame_right from '../images/generation/social_evening_frame_right.png';

import morning_bg from '../images/frame/morning_bg.png';
import morning_hill from '../images/frame/morning_hill.png';

import afternoon_bg from '../images/frame/afternoon_bg.png';
import afternoon_hill from '../images/frame/afternoon_hill.png';

import evening_bg from '../images/frame/evening_bg.png';
import evening_hill from '../images/frame/evening_hill.png';

var RNFS = require('react-native-fs');

const getFrameAsset = () => {
  var today = new Date()
  var curHr = today.getHours()

  if (curHr < 12) {
    return {"bg": morning_bg, "hill": morning_hill, "frame_top": morning_frame_top, "frame_left": morning_frame_left, "frame_right": morning_frame_right};
  } else if (curHr < 18) {
    return {"bg": afternoon_bg, "hill": afternoon_hill, "frame_top": afternoon_frame_top, "frame_left": afternoon_frame_left, "frame_right": afternoon_frame_right};
  } else {
    return {"bg": evening_bg, "hill": evening_hill, "frame_top": evening_frame_top, "frame_left": evening_frame_left, "frame_right": evening_frame_right};
  }
}

const getDetailedLineInfo = async (nTotalLines, title, content, lineHeight, imageHeight) => {
  let detailedLineInfo = [];
  let nLineCounter = 0;

  const fontSpecs: TSFontSpecs = {
    fontFamily: 'Lora-Regular',
    fontSize: 32
  }  

  while (nLineCounter < nTotalLines) {
    const contentSize = await rnTextSize.measure({
      text:content,  
      width: 800,  
      lineInfoForLine: nLineCounter,
      ...fontSpecs
      })  

    let posInfo = {x: (1200 - contentSize.lineInfo.width) / 2 - 18, y: 160 + lineHeight * nLineCounter};
    detailedLineInfo.push({position: posInfo, text: content.substring(contentSize.lineInfo.start, contentSize.lineInfo.end), textSize: 32, color: '#FFFFFF', fontName: 'Lora-Regular'});

    nLineCounter += 1;
  }  

  const titleFontSpecs: TSFontSpecs = {
    fontFamily: 'Lora-Regular',
    fontSize: 40
  }  

  const titleSize = await rnTextSize.measure({
    text:title,  
    width: 800,  
    lineInfoForLine: 0,
    ...titleFontSpecs
    })  

  let titleHeight = Math.ceil(titleSize.lineInfo.bottom);
  let posTitleInfo = {x: (1200 - titleSize.lineInfo.width) / 2 - 18, y: imageHeight - (160 - titleHeight) / 2 - titleHeight};
  detailedLineInfo.push({position: posTitleInfo, text: title, textSize: 40, color: '#FFFFFF', fontName: 'Lora-Regular'});

  return detailedLineInfo;
}

export const makeHadithImage = async (title, content) => {
  RNFS.unlink(RNFS.CachesDirectoryPath + '/share.jpg');

  let {bg, hill, frame_top, frame_left, frame_right} = getFrameAsset();
  let tempFiles = [];

  const fontSpecs: TSFontSpecs = {
    fontFamily: 'Lora-Regular',
    fontSize: 32
  }  

  let nLineCounter = 0;
  let nLineHeight = 0;
  let nTotalLines = 0;

  const contentInfo = await rnTextSize.measure({
    text:content,  
    width: 800,  
    lineInfoForLine: nLineCounter,
    ...fontSpecs
    })  

  nTotalLines = contentInfo.lineCount;
  nLineHeight = Math.ceil(contentInfo.lineInfo.bottom) + 10;

  return new Promise(function(resolve, reject) {
    //calculate positions
    const imageHeight = 320 + nTotalLines * nLineHeight;
    const topX = (1200 - 61) / 2;
    const topY = (160 - 64) / 2;
    const leftX = (160 - 76) / 2;
    const rightX = 1200 - leftX - 76;
    const sideY = (imageHeight - 201) / 2;

    ImageResizer.createResizedImage(Image.resolveAssetSource(bg).uri, 1200, imageHeight, 'JPEG', 100, 0, undefined, false, {mode: 'stretch', onlyScaleDown: false})
      .then(response => {
        tempFiles.push(response.path);

        //add frame and hill
        Marker.markImage({ //adds hill
          src: response.uri,
          markerSrc: hill,
          X: 0,
          Y: imageHeight - 200,
          scale: 1,
          markerScale: 0.5,
          quality: 100,
          saveFormat: ImageFormat.jpg
        }).then((path) => {
          tempFiles.push(path);
          Marker.markImage({ //adds top 
            src: path,
            markerSrc: frame_top,
            X: topX,
            Y: topY,
            scale: 1,
            markerScale: 1,
            quality: 100,
            saveFormat: ImageFormat.jpg
          }).then((path) => {
            tempFiles.push(path);
            Marker.markImage({ //adds left
              src: path,
              markerSrc: frame_left,
              X: leftX,
              Y: sideY,
              scale: 1,
              markerScale: 1,
              quality: 100,
              saveFormat: ImageFormat.jpg
            }).then((path) => {
              tempFiles.push(path);
              Marker.markImage({ //adds right
                src: path,
                markerSrc: frame_right,
                X: rightX,
                Y: sideY,
                scale: 1,
                markerScale: 1,
                quality: 100,
                saveFormat: ImageFormat.jpg
              }).then((path) => {
                tempFiles.push(path);
                //adds text
                getDetailedLineInfo(nTotalLines, title, content, nLineHeight, imageHeight).then(info => {
                  RNPhotoManipulator.printText(path, info).then(async (path) => {
                      //remove all temp files;
                      tempFiles.map((eachFile) => {
                        RNFS.unlink(eachFile);
                      });

                      const finalPath = RNFS.CachesDirectoryPath + '/share.jpg';
                      await RNFS.moveFile(path, finalPath);

                      resolve(finalPath);
                  });
                });
              }).catch((err) => {
                reject(err);
              })  
            }).catch((err) => {
              reject(err);
            })  

          }).catch((err) => {
            reject(err);
          })  
        }).catch((err) => {
          reject(err);
        })       
      })
      .catch(err => {
        reject(err);
      }); 
  });

}

