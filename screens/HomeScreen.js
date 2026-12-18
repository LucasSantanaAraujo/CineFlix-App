import React, { useEffect, useContext, useState } from 'react';
import { View, Text, ScrollView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { styles, theme } from '../theme';
import TrendingMovies from '../components/TrendingMovies';
import MovieList from '../components/MovieList';
import Loading from '../components/Loading';
import {
    fetchTopRatedMovies,
    fetchTrendingMovies,
    fetchUpComingMovies,
    fetchActionMovies,
    fetchComedyMovies,
    fetchHorrorMovies,
} from '../api/MovieDB';
import { AppContext } from '../store';
import {
    SET_TRENDING,
    SET_UPCOMING,
    SET_TOP_RATED,
    SET_ACTION_MOVIES,
    SET_COMEDY_MOVIES,
    SET_HORROR_MOVIES,
} from '../store/actions';

const ios = Platform.OS === 'ios';

export default function HomeScreen() {
    const { state, dispatch } = useContext(AppContext);
    const { trending, upcoming, topRated, actionMovies, comedyMovies, horrorMovies } = state;

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const loadMovies = async () => {
            const requests = [
                [SET_TRENDING, fetchTrendingMovies],
                [SET_UPCOMING, fetchUpComingMovies],
                [SET_TOP_RATED, fetchTopRatedMovies],
                [SET_ACTION_MOVIES, fetchActionMovies],
                [SET_COMEDY_MOVIES, fetchComedyMovies],
                [SET_HORROR_MOVIES, fetchHorrorMovies],
            ];

            const responses = await Promise.all(requests.map(([, fetcher]) => fetcher()));
            if (!active) return;

            responses.forEach((response, index) => {
                if (response?.results) {
                    dispatch({ type: requests[index][0], payload: response.results });
                }
            });

            setLoading(false);
        };

        loadMovies();

        return () => {
            active = false;
        };
    }, [dispatch]);

    return (
        <View style={styles.container}>
            <SafeAreaView style={ios ? { marginBottom: -8 } : { marginBottom: 12 }}>
                <StatusBar style="light" translucent />
                <View style={[styles.flexRow, styles.justifyBetween, styles.alignCenter, styles.mx4]}>
                    <View style={{ width: 30 }} />
                    <Text style={{ fontSize: 28, fontWeight: 'bold', color: theme.textWhite }}>
                        <Text style={styles.textAccent}>Cine</Text>Flix
                    </Text>
                    <View style={{ width: 30 }} />
                </View>
            </SafeAreaView>

            {loading ? (
                <Loading />
            ) : (
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 10 }}
                >
                    {trending.length > 0 && <TrendingMovies data={trending} />}

                    <MovieList title="Upcoming" data={upcoming} hideSeeAll />
                    <MovieList title="Top Rated" data={topRated} hideSeeAll />
                    <MovieList title="Action & Adventure" data={actionMovies} hideSeeAll />
                    <MovieList title="Comedy" data={comedyMovies} hideSeeAll />
                    <MovieList title="Horror" data={horrorMovies} hideSeeAll />
                </ScrollView>
            )}
        </View>
    );
}
