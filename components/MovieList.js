import React from 'react';
import {
    View,
    Text,
    ScrollView,
    Image,
    TouchableOpacity,
    TouchableWithoutFeedback,
    StyleSheet,
    Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { image185, fallbackMoviePoster } from '../api/MovieDB';
import { theme } from '../theme';

const { width, height } = Dimensions.get('window');

export default function MovieList({ title, data = [], hideSeeAll }) {
    const navigation = useNavigation();

    return (
        <View style={styles.wrapper}>
            <View style={styles.header}>
                <Text style={styles.title}>{title}</Text>
                {!hideSeeAll && (
                    <TouchableOpacity>
                        <Text style={styles.seeAll}>See all</Text>
                    </TouchableOpacity>
                )}
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {data.map((item, index) => (
                    <TouchableWithoutFeedback
                        key={`${item.id}-${index}`}
                        onPress={() => navigation.push('Movie', item)}
                    >
                        <View style={styles.movieCard}>
                            <Image
                                source={{ uri: image185(item.poster_path) || fallbackMoviePoster }}
                                style={styles.movieImage}
                            />
                            <Text style={styles.movieTitle}>
                                {item.title?.length > 14 ? `${item.title.slice(0, 14)}...` : item.title}
                            </Text>
                        </View>
                    </TouchableWithoutFeedback>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        marginBottom: 32,
    },
    scrollContent: {
        paddingHorizontal: 16,
    },
    header: {
        flexDirection: 'row',
        marginHorizontal: 16,
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    title: {
        color: theme.textWhite,
        fontSize: 18,
        fontWeight: '600',
    },
    seeAll: {
        color: theme.textWhite,
        fontSize: 16,
    },
    movieCard: {
        marginRight: 16,
        width: width * 0.33,
    },
    movieImage: {
        width: '100%',
        height: height * 0.22,
        borderRadius: 16,
    },
    movieTitle: {
        color: theme.neutral300,
        marginTop: 4,
        fontSize: 12,
    },
});
