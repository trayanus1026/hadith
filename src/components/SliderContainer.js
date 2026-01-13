import * as React from 'react';
import {useEffect, useContext} from 'react';
import {SafeAreaView, ScrollView, Text, View, StyleSheet} from 'react-native';
import { Slider } from "@miblanchard/react-native-slider";
import AppContext from '../components/AppContext'
import AsyncStorage from '@react-native-community/async-storage';

const DEFAULT_VALUE = 0;

const SliderContainer = (props: {
    caption: string;
    children: React.ReactElement;
    sliderValue?: Array<number>;
    trackMarks?: Array<number>;
}) => {
    const globalStore = useContext(AppContext);  

    const {caption, sliderValue, trackMarks} = props;
    const [value, setValue] = React.useState(
        sliderValue ? sliderValue : DEFAULT_VALUE,
    );
    let renderTrackMarkComponent: React.ReactNode;

    useEffect(() => {
        globalStore.setBookFontSize(value[0]);
        AsyncStorage.setItem('@hadithfontsize', JSON.stringify(value[0]));
    }, [value]);

    if (trackMarks?.length && (!Array.isArray(value) || value?.length === 1)) {
        renderTrackMarkComponent = (index: number) => {
            const currentMarkValue = trackMarks[index];
            const currentSliderValue =
                value || (Array.isArray(value) && value[0]) || 0;
            const style =
                currentMarkValue > Math.max(currentSliderValue)
                    ? styles.activeMark
                    : styles.inactiveMark;
            return <View style={style} />;
        };
    }

    const renderChildren = () => {
        return React.Children.map(
            props.children,
            (child: React.ReactElement) => {
                if (!!child && child.type === Slider) {
                    return React.cloneElement(child, {
                        onValueChange: setValue,
                        renderTrackMarkComponent,
                        trackMarks,
                        value,
                    });
                }

                return child;
            },
        );
    };

    return (
        <View style={styles.sliderContainer}>
            {renderChildren()}
        </View>
    );
};

const styles = StyleSheet.create({
    sliderContainer: {
        width: "60%",
        paddingVertical: 16,
        alignItems: 'stretch',
        justifyContent: 'flex-start',
        margin: 16,
        paddingBottom: 20,
    },
    titleContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    activeMark: {
        backgroundColor: '#d3d3d3',
        width: 2,
        height: 12,
        left: -1,
    },
    inactiveMark: {
        backgroundColor: '#A91F5B',
        width: 2,
        height: 12,
        left: 10,
    },    
});

export default SliderContainer;