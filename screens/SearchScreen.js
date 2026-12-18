import React, { useCallback, useState, useContext, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    ScrollView,
    Image,
    TouchableOpacity,
    TouchableWithoutFeedback,
    Dimensions,
    StyleSheet,
    Modal,
    Vibration,
    Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { MagnifyingGlassIcon, XMarkIcon } from 'react-native-heroicons/outline';
import { StarIcon as StarIconSolid } from 'react-native-heroicons/solid';
import { Accelerometer } from 'expo-sensors';
import debounce from 'lodash.debounce';
import Loading from '../components/Loading';
import { fallbackMoviePoster, image185, image500, searchMovies } from '../api/MovieDB';
import { theme, styles as globalStyles } from '../theme';
import { AppContext } from '../store';
import { SET_SEARCH_RESULTS, CLEAR_SEARCH } from '../store/actions';

const { width, height } = Dimensions.get('window');

const MIN_QUERY_LENGTH = 3;
const SHAKE_THRESHOLD = 3.0;
const THINKING_DELAY = 1500;
// Ignore further shakes for a moment, so one long shake does not restart the
// suggestion over and over while the card is still on screen.
const SHAKE_COOLDOWN = 2000;

export default function SearchScreen() {
    const navigation = useNavigation();
    const { state, dispatch } = useContext(AppContext);
    const { searchResults, trending, topRated } = state;

    const [loading, setLoading] = useState(false);
    const [searchText, setSearchText] = useState('');

    const [showSuggestion, setShowSuggestion] = useState(false);
    const [isChoosing, setIsChoosing] = useState(false);
    const [suggestedMovie, setSuggestedMovie] = useState(null);

    const subscriptionRef = useRef(null);
    const thinkingTimeoutRef = useRef(null);
    const scaleAnim = useRef(new Animated.Value(0)).current;

    // The accelerometer listener is registered once, so the shake handler reads
    // the current pool and busy flag from refs instead of a stale closure.
    const isChoosingRef = useRef(false);
    const lastShakeRef = useRef(0);
    const poolRef = useRef([]);

    useEffect(() => {
        poolRef.current = [...trending, ...topRated];
    }, [trending, topRated]);

    const pickRandomMovie = useCallback(() => {
        const pool = poolRef.current;
        if (pool.length === 0) return;

        Vibration.vibrate(100);
        lastShakeRef.current = Date.now();
        isChoosingRef.current = true;
        setIsChoosing(true);
        setShowSuggestion(true);

        thinkingTimeoutRef.current = setTimeout(() => {
            setSuggestedMovie(pool[Math.floor(Math.random() * pool.length)]);
            isChoosingRef.current = false;
            setIsChoosing(false);

            scaleAnim.setValue(0);
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 5,
                useNativeDriver: true,
            }).start();
        }, THINKING_DELAY);
    }, [scaleAnim]);

    // Shake to suggest needs an accelerometer. A desktop browser has none, so
    // the screen has to keep working without the gesture.
    useFocusEffect(
        useCallback(() => {
            let cancelled = false;

            const startSensor = async () => {
                try {
                    const available = await Accelerometer.isAvailableAsync();
                    if (!available || cancelled) return;

                    Accelerometer.setUpdateInterval(100);
                    subscriptionRef.current = Accelerometer.addListener(({ x, y, z }) => {
                        const force = Math.abs(x) + Math.abs(y) + Math.abs(z);
                        const ready = Date.now() - lastShakeRef.current > SHAKE_COOLDOWN;
                        if (force > SHAKE_THRESHOLD && !isChoosingRef.current && ready) {
                            pickRandomMovie();
                        }
                    });
                } catch {
                    // No sensor on this platform: carry on without the gesture.
                }
            };

            startSensor();

            return () => {
                cancelled = true;
                subscriptionRef.current?.remove();
                subscriptionRef.current = null;
                clearTimeout(thinkingTimeoutRef.current);
            };
        }, [pickRandomMovie])
    );

    const handleSearch = useCallback(
        value => {
            if (value && value.length >= MIN_QUERY_LENGTH) {
                setLoading(true);
                searchMovies({
                    query: value,
                    include_adult: 'false',
                    language: 'en-US',
                    page: '1',
                }).then(data => {
                    setLoading(false);
                    if (data?.results) dispatch({ type: SET_SEARCH_RESULTS, payload: data.results });
                });
            } else {
                dispatch({ type: CLEAR_SEARCH });
                setLoading(false);
            }
        },
        [dispatch]
    );

    const debouncedSearch = useRef(debounce(handleSearch, 400)).current;

    useEffect(() => () => debouncedSearch.cancel(), [debouncedSearch]);

    const clearSearch = () => {
        setSearchText('');
        debouncedSearch.cancel();
        dispatch({ type: CLEAR_SEARCH });
    };

    const noResults = !loading && searchResults.length === 0 && searchText.length >= MIN_QUERY_LENGTH;
    const showPopcorn = searchText.length === 0 || noResults;

    return (
        <SafeAreaView style={globalStyles.container}>
            <Modal
                transparent
                visible={showSuggestion}
                animationType="fade"
                onRequestClose={() => setShowSuggestion(false)}
            >
                <View style={styles.modalOverlay}>
                    <TouchableWithoutFeedback onPress={() => setShowSuggestion(false)}>
                        <View style={styles.modalBackground} />
                    </TouchableWithoutFeedback>

                    <View style={styles.modalContentWrapper}>
                        {isChoosing ? (
                            <View style={styles.thinkingContainer}>
                                <Image
                                    source={require('../assets/popcorn.png')}
                                    style={styles.thinkingImage}
                                />
                                <Text style={styles.thinkingText}>Picking a movie...</Text>
                                <Loading />
                            </View>
                        ) : (
                            suggestedMovie && (
                                <Animated.View
                                    style={[styles.suggestionCard, { transform: [{ scale: scaleAnim }] }]}
                                >
                                    <View style={styles.cardHeader}>
                                        <Text style={styles.suggestionTitle}>Suggested movie</Text>
                                    </View>

                                    <TouchableOpacity
                                        onPress={() => {
                                            setShowSuggestion(false);
                                            navigation.push('Movie', suggestedMovie);
                                        }}
                                        activeOpacity={0.9}
                                    >
                                        <Image
                                            source={{
                                                uri: image500(suggestedMovie?.poster_path) || fallbackMoviePoster,
                                            }}
                                            style={styles.suggestionImage}
                                        />

                                        <View style={styles.cardBody}>
                                            <Text style={styles.movieTitle}>{suggestedMovie?.title}</Text>

                                            <View style={styles.ratingContainer}>
                                                <StarIconSolid size={20} color={theme.accent} />
                                                <Text style={styles.ratingText}>
                                                    {suggestedMovie?.vote_average?.toFixed(1)} / 10
                                                </Text>
                                            </View>
                                        </View>
                                    </TouchableOpacity>

                                    <View style={styles.cardFooter}>
                                        <Text style={styles.shakeAgainText}>
                                            Shake again for another suggestion
                                        </Text>
                                    </View>
                                </Animated.View>
                            )
                        )}
                    </View>
                </View>
            </Modal>

            <View style={styles.searchContainer}>
                <TextInput
                    placeholder="Search movies"
                    placeholderTextColor={theme.neutral400}
                    style={styles.searchInput}
                    onChangeText={text => {
                        setSearchText(text);
                        debouncedSearch(text);
                    }}
                    value={searchText}
                />
                {searchText.length > 0 ? (
                    <TouchableOpacity onPress={clearSearch} style={styles.searchCancelButton}>
                        <XMarkIcon size={25} color={theme.textWhite} />
                    </TouchableOpacity>
                ) : (
                    <View style={styles.searchCancelButton}>
                        <MagnifyingGlassIcon size={25} color={theme.neutral500} />
                    </View>
                )}
            </View>

            {loading ? (
                <Loading />
            ) : (
                <View style={{ flex: 1 }}>
                    {searchResults.length > 0 && (
                        <ScrollView contentContainerStyle={styles.resultsScroll}>
                            <Text style={styles.resultsCount}>Results ({searchResults.length})</Text>
                            <View style={styles.resultsWrapper}>
                                {searchResults.map((item, index) => (
                                    <TouchableWithoutFeedback
                                        key={`${item.id}-${index}`}
                                        onPress={() => navigation.push('Movie', item)}
                                    >
                                        <View style={styles.resultCard}>
                                            <Image
                                                source={{
                                                    uri: image185(item?.poster_path) || fallbackMoviePoster,
                                                }}
                                                style={styles.resultImage}
                                            />
                                            <Text style={styles.resultTitle}>
                                                {item?.title?.length > 22
                                                    ? `${item.title.slice(0, 22)}...`
                                                    : item.title}
                                            </Text>
                                        </View>
                                    </TouchableWithoutFeedback>
                                ))}
                            </View>
                        </ScrollView>
                    )}

                    {showPopcorn && (
                        <View style={styles.popcornContainer}>
                            <Image
                                source={require('../assets/popcorn.png')}
                                style={styles.popcornImage}
                                resizeMode="contain"
                            />
                            {noResults ? (
                                <Text style={styles.notFoundText}>No movie found...</Text>
                            ) : (
                                <Text style={styles.hintText}>
                                    Search for a movie or{'\n'}
                                    <Text style={styles.hintAccent}>shake your phone</Text>
                                    {'\n'}for a suggestion.
                                </Text>
                            )}
                        </View>
                    )}
                </View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    searchContainer: {
        flexDirection: 'row',
        marginHorizontal: 16,
        marginBottom: 12,
        borderRadius: 24,
        alignItems: 'center',
        backgroundColor: '#374151',
        borderWidth: 1,
        borderColor: theme.neutral500,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: theme.textWhite,
        paddingHorizontal: 12,
        paddingVertical: 12,
        fontWeight: '600',
    },
    searchCancelButton: {
        padding: 8,
        borderRadius: 24,
        margin: 4,
    },
    resultsScroll: { paddingHorizontal: 16, paddingBottom: 20 },
    resultsCount: { color: theme.textWhite, fontWeight: '600', marginBottom: 8 },
    resultsWrapper: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    resultCard: {
        marginBottom: 16,
        width: width * 0.44,
    },
    resultImage: {
        width: '100%',
        height: height * 0.3,
        borderRadius: 16,
    },
    resultTitle: {
        marginTop: 4,
        color: theme.neutral300,
    },
    popcornContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        opacity: 0.5,
    },
    popcornImage: { width: 200, height: 200 },
    notFoundText: {
        color: theme.textWhite,
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 10,
    },
    hintText: { color: theme.neutral400, marginTop: 20, textAlign: 'center' },
    hintAccent: { fontWeight: 'bold', color: theme.accent },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.7)',
    },
    modalBackground: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
    },
    modalContentWrapper: {
        width: width * 0.85,
        alignItems: 'center',
        zIndex: 10,
    },
    thinkingContainer: {
        backgroundColor: theme.neutral900,
        padding: 30,
        borderRadius: 20,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.neutral500,
    },
    thinkingImage: { width: 100, height: 100, marginBottom: 20 },
    thinkingText: {
        color: theme.accent,
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    suggestionCard: {
        backgroundColor: theme.neutral800,
        borderRadius: 24,
        width: '100%',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: theme.accent,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.5,
        shadowRadius: 20,
        elevation: 10,
    },
    cardHeader: {
        backgroundColor: theme.accent,
        padding: 10,
        alignItems: 'center',
    },
    suggestionTitle: {
        color: theme.neutral900,
        fontWeight: 'bold',
        fontSize: 18,
        textTransform: 'uppercase',
    },
    suggestionImage: {
        width: '100%',
        height: height * 0.45,
        resizeMode: 'cover',
    },
    cardBody: { padding: 15, alignItems: 'center' },
    movieTitle: {
        color: theme.textWhite,
        fontSize: 22,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 5,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 5,
    },
    ratingText: {
        color: theme.textWhite,
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 8,
    },
    cardFooter: {
        backgroundColor: theme.neutral900,
        padding: 10,
        alignItems: 'center',
    },
    shakeAgainText: {
        color: theme.neutral400,
        fontSize: 12,
        fontStyle: 'italic',
    },
});
