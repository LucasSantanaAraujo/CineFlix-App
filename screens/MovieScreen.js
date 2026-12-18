import React, { useEffect, useState, useContext } from 'react';
import {
    View,
    Text,
    TextInput,
    KeyboardAvoidingView,
    ScrollView,
    TouchableOpacity,
    Dimensions,
    Image,
    Platform,
    Alert,
    StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeftIcon, StarIcon as StarIconOutline, TrashIcon } from 'react-native-heroicons/outline';
import { HeartIcon, StarIcon as StarIconSolid } from 'react-native-heroicons/solid';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import { styles as globalStyles, theme } from '../theme';
import MovieList from '../components/MovieList';
import Cast from '../components/Cast';
import Loading from '../components/Loading';
import {
    fetchMovieCredits,
    fetchMovieDetails,
    fetchSimilarMovies,
    fallbackMoviePoster,
    image500,
} from '../api/MovieDB';
import { AppContext } from '../store';
import {
    SET_MOVIE_DETAILS,
    SET_MOVIE_CAST,
    SET_SIMILAR_MOVIES,
    ADD_TO_WATCHLIST,
    REMOVE_FROM_WATCHLIST,
    SET_REVIEWS,
    ADD_REVIEW,
    DELETE_REVIEW,
} from '../store/actions';
import { supabase } from '../lib/supabase';

const { width, height } = Dimensions.get('window');
const ios = Platform.OS === 'ios';
const RATING_STARS = [1, 2, 3, 4, 5];

export default function MovieScreen() {
    const { params: item } = useRoute();
    const navigation = useNavigation();

    const { state, dispatch } = useContext(AppContext);
    const { currentMovie, currentCast, currentSimilar, user, watchlist, currentReviews } = state;

    const [loading, setLoading] = useState(true);
    const [comment, setComment] = useState('');
    const [rating, setRating] = useState(0);
    const [submitting, setSubmitting] = useState(false);

    const isFavourite = watchlist.some(entry => String(entry.movie_id) === String(item.id));

    useEffect(() => {
        let active = true;

        const loadMovie = async () => {
            setLoading(true);

            const [details, credits, similar, reviews] = await Promise.all([
                fetchMovieDetails(item.id),
                fetchMovieCredits(item.id),
                fetchSimilarMovies(item.id),
                supabase
                    .from('reviews')
                    .select('*')
                    .eq('movie_id', item.id)
                    .order('created_at', { ascending: false }),
            ]);

            if (!active) return;

            if (details) dispatch({ type: SET_MOVIE_DETAILS, payload: details });
            if (credits?.cast) dispatch({ type: SET_MOVIE_CAST, payload: credits.cast });
            if (similar?.results) dispatch({ type: SET_SIMILAR_MOVIES, payload: similar.results });
            if (reviews?.data) dispatch({ type: SET_REVIEWS, payload: reviews.data });

            setLoading(false);
        };

        loadMovie();

        return () => {
            active = false;
        };
    }, [item, dispatch]);

    const handlePostReview = async () => {
        if (!user) {
            Alert.alert('Error', 'You need to be logged in to review a movie.');
            return;
        }
        if (rating === 0) {
            Alert.alert('Missing rating', 'Pick a star rating first.');
            return;
        }
        if (!comment.trim()) {
            Alert.alert('Missing comment', 'Write a comment before posting.');
            return;
        }

        setSubmitting(true);

        const { data, error } = await supabase
            .from('reviews')
            .insert([{
                user_id: user.id,
                username: user.username,
                movie_id: item.id,
                rating,
                comment: comment.trim(),
            }])
            .select()
            .single();

        if (data && !error) {
            dispatch({ type: ADD_REVIEW, payload: data });
            setComment('');
            setRating(0);
        } else {
            Alert.alert('Error', 'The review could not be published.');
        }

        setSubmitting(false);
    };

    const handleDeleteReview = async reviewId => {
        const { error } = await supabase.from('reviews').delete().eq('id', reviewId);

        if (error) {
            Alert.alert('Error', 'The review could not be deleted.');
            return;
        }

        dispatch({ type: DELETE_REVIEW, payload: reviewId });
    };

    const toggleWatchlist = async () => {
        if (!user) {
            Alert.alert('Error', 'You need to be logged in.');
            return;
        }

        if (isFavourite) {
            dispatch({ type: REMOVE_FROM_WATCHLIST, payload: item.id });

            const { error } = await supabase
                .from('watchlist')
                .delete()
                .eq('user_id', user.id)
                .eq('movie_id', item.id);

            if (error) Alert.alert('Error', 'Could not remove the movie from your watchlist.');
            return;
        }

        const { data, error } = await supabase
            .from('watchlist')
            .insert([{
                user_id: user.id,
                movie_id: item.id,
                title: currentMovie?.title || item.title,
                poster_path: currentMovie?.poster_path || item.poster_path,
            }])
            .select()
            .single();

        if (data && !error) {
            dispatch({ type: ADD_TO_WATCHLIST, payload: data });
        } else {
            Alert.alert('Error', 'Could not add the movie to your watchlist.');
        }
    };

    const renderInputStars = () => (
        <View style={styles.starRow}>
            {RATING_STARS.map(star => (
                <TouchableOpacity key={star} onPress={() => setRating(star)}>
                    {star <= rating ? (
                        <StarIconSolid size={30} color={theme.accent} />
                    ) : (
                        <StarIconOutline size={30} color={theme.textWhite} />
                    )}
                </TouchableOpacity>
            ))}
        </View>
    );

    const renderStaticStars = value => (
        <View style={globalStyles.flexRow}>
            {RATING_STARS.map(star =>
                star <= value ? (
                    <StarIconSolid key={star} size={15} color={theme.accent} />
                ) : (
                    <StarIconOutline key={star} size={15} color={theme.neutral500} />
                )
            )}
        </View>
    );

    return (
        <KeyboardAvoidingView
            behavior={ios ? 'padding' : 'height'}
            style={styles.screen}
        >
            <SafeAreaView style={[styles.header, { marginTop: ios ? 0 : 12 }]}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={[globalStyles.accentBg, styles.backButton]}
                >
                    <ChevronLeftIcon size={28} strokeWidth={2.5} color={theme.textWhite} />
                </TouchableOpacity>
                <TouchableOpacity onPress={toggleWatchlist}>
                    <HeartIcon size={35} color={isFavourite ? '#ef4444' : theme.textWhite} />
                </TouchableOpacity>
            </SafeAreaView>

            <ScrollView
                contentContainerStyle={{ paddingBottom: 20 }}
                style={globalStyles.container}
                keyboardShouldPersistTaps="handled"
            >
                <View style={{ width: '100%' }}>
                    {loading ? (
                        <Loading />
                    ) : (
                        <View>
                            <Image
                                source={{ uri: image500(currentMovie?.poster_path) || fallbackMoviePoster }}
                                style={styles.poster}
                            />
                            <LinearGradient
                                colors={['transparent', 'rgba(23,23,23,0.8)', 'rgba(23,23,23,1)']}
                                style={styles.posterGradient}
                            />
                        </View>
                    )}
                </View>

                <View style={styles.details}>
                    <Text style={styles.movieTitle}>{currentMovie?.title}</Text>

                    {currentMovie?.vote_average ? (
                        <View style={styles.ratingRow}>
                            <StarIconSolid size={22} color={theme.accent} />
                            <Text style={styles.ratingValue}>
                                {currentMovie.vote_average.toFixed(1)}
                                <Text style={styles.ratingScale}> / 10</Text>
                            </Text>
                        </View>
                    ) : null}

                    <Text style={styles.metaLine}>
                        {currentMovie?.status} • {currentMovie?.release_date?.split('-')[0]} •{' '}
                        {currentMovie?.runtime} min
                    </Text>

                    <View style={styles.genreRow}>
                        {currentMovie?.genres?.map((genre, index) => (
                            <Text key={genre.id} style={styles.genre}>
                                {genre.name}
                                {index + 1 !== currentMovie.genres.length ? ' •' : ''}
                            </Text>
                        ))}
                    </View>

                    <Text style={styles.overview}>{currentMovie?.overview}</Text>
                </View>

                {currentCast.length > 0 && <Cast navigation={navigation} cast={currentCast} />}
                {currentSimilar.length > 0 && (
                    <MovieList title="Similar Movies" hideSeeAll data={currentSimilar} />
                )}

                <View style={styles.reviewsSection}>
                    <Text style={styles.sectionTitle}>Reviews and ratings</Text>

                    <View style={styles.reviewForm}>
                        <Text style={styles.formLabel}>Leave your rating:</Text>
                        {renderInputStars()}
                        <TextInput
                            placeholder="Write your comment..."
                            placeholderTextColor={theme.neutral400}
                            style={styles.commentInput}
                            multiline
                            value={comment}
                            onChangeText={setComment}
                        />
                        <TouchableOpacity
                            style={styles.submitButton}
                            onPress={handlePostReview}
                            disabled={submitting}
                        >
                            <Text style={styles.submitButtonText}>
                                {submitting ? 'Posting...' : 'Post'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.commentsCount}>Comments ({currentReviews.length})</Text>

                    {currentReviews.map(review => (
                        <View key={review.id} style={styles.reviewCard}>
                            <View style={styles.reviewHeader}>
                                <Text style={styles.reviewAuthor}>@{review.username}</Text>
                                {renderStaticStars(review.rating)}
                            </View>
                            <Text style={styles.reviewComment}>{review.comment}</Text>
                            {user?.id === review.user_id && (
                                <TouchableOpacity
                                    style={styles.deleteButton}
                                    onPress={() => handleDeleteReview(review.id)}
                                >
                                    <TrashIcon size={18} color="#ef4444" />
                                    <Text style={styles.deleteText}>Delete</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    ))}

                    {currentReviews.length === 0 && (
                        <Text style={styles.emptyReviews}>Be the first to review this movie.</Text>
                    )}

                    <View style={{ height: 50 }} />
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: theme.neutral900 },
    header: {
        position: 'absolute',
        zIndex: 20,
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
    },
    backButton: { padding: 8, borderRadius: 12 },
    poster: { width, height: height * 0.55 },
    posterGradient: {
        width,
        height: height * 0.4,
        position: 'absolute',
        bottom: 0,
    },
    details: { marginTop: -(height * 0.09), paddingHorizontal: 16 },
    movieTitle: {
        color: theme.textWhite,
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 8,
    },
    ratingRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    ratingValue: {
        color: theme.textWhite,
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 5,
    },
    ratingScale: { fontSize: 14, fontWeight: 'normal' },
    metaLine: { color: theme.neutral400, textAlign: 'center', marginBottom: 8 },
    genreRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        flexWrap: 'wrap',
        marginBottom: 12,
    },
    genre: { color: theme.neutral400, marginHorizontal: 4 },
    overview: { color: theme.neutral400, marginBottom: 16 },
    reviewsSection: { marginTop: 20, paddingHorizontal: 16 },
    sectionTitle: {
        color: theme.textWhite,
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    reviewForm: {
        backgroundColor: '#374151',
        padding: 15,
        borderRadius: 15,
        marginBottom: 20,
    },
    formLabel: { color: theme.textWhite, marginBottom: 10 },
    starRow: { flexDirection: 'row', marginBottom: 10 },
    commentInput: {
        backgroundColor: theme.neutral900,
        color: theme.textWhite,
        padding: 10,
        borderRadius: 10,
        height: 80,
        textAlignVertical: 'top',
    },
    submitButton: {
        backgroundColor: theme.accent,
        marginTop: 15,
        padding: 10,
        borderRadius: 10,
        alignItems: 'center',
    },
    submitButtonText: { color: theme.textWhite, fontWeight: 'bold', fontSize: 16 },
    commentsCount: { color: theme.textWhite, fontSize: 16, marginBottom: 10 },
    reviewCard: {
        backgroundColor: theme.neutral800,
        padding: 15,
        borderRadius: 15,
        marginBottom: 10,
    },
    reviewHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5,
    },
    reviewAuthor: { color: theme.accent, fontWeight: 'bold', fontSize: 16 },
    reviewComment: { color: theme.neutral400, marginBottom: 10 },
    deleteButton: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-end',
    },
    deleteText: { color: '#ef4444', marginLeft: 5, fontSize: 12 },
    emptyReviews: { color: theme.neutral500, textAlign: 'center', fontStyle: 'italic' },
});
