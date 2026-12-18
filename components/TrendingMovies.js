import React from 'react';
import { View, Text, Image, TouchableWithoutFeedback, StyleSheet, Dimensions } from 'react-native';
import Carousel from 'react-native-snap-carousel';
import { useNavigation } from '@react-navigation/native';
import { image500, fallbackMoviePoster } from '../api/MovieDB';
import { theme } from '../theme';

const { width, height } = Dimensions.get('window');

export default function TrendingMovies({ data = [], hideTitle = false }) {
    const navigation = useNavigation();

    const openMovie = item => navigation.push('Movie', item);

    return (
        <View style={styles.wrapper}>
            {!hideTitle && <Text style={styles.title}>Trending</Text>}

            <Carousel
                data={data}
                renderItem={({ item }) => <MovieCard item={item} onPress={openMovie} />}
                firstItem={1}
                inactiveSlideOpacity={0.6}
                sliderWidth={width}
                itemWidth={width * 0.62}
                slideStyle={styles.slide}
            />
        </View>
    );
}

const MovieCard = ({ item, onPress }) => (
    <TouchableWithoutFeedback onPress={() => onPress(item)}>
        <Image
            source={{ uri: image500(item.poster_path) || fallbackMoviePoster }}
            style={styles.movieImage}
        />
    </TouchableWithoutFeedback>
);

const styles = StyleSheet.create({
    wrapper: {
        marginBottom: 32,
    },
    slide: {
        display: 'flex',
        alignItems: 'center',
    },
    title: {
        color: theme.textWhite,
        fontSize: 18,
        marginHorizontal: 16,
        marginBottom: 12,
        fontWeight: '600',
    },
    movieImage: {
        width: width * 0.6,
        height: height * 0.4,
        borderRadius: 16,
    },
});
