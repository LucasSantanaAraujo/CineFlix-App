import React, { useEffect, useState, useContext } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Dimensions,
    Image,
    StyleSheet,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeftIcon } from 'react-native-heroicons/outline';
import { useNavigation, useRoute } from '@react-navigation/native';
import Loading from '../components/Loading';
import MovieList from '../components/MovieList';
import { fetchPersonDetails, fetchPersonMovies, image342, fallbackPersonImage } from '../api/MovieDB';
import { styles as globalStyles, theme } from '../theme';
import { AppContext } from '../store';
import { SET_PERSON_DETAILS, SET_PERSON_MOVIES } from '../store/actions';

const { width, height } = Dimensions.get('window');
const ios = Platform.OS === 'ios';

// TMDB encodes gender as 0 unknown, 1 female, 2 male, 3 non-binary.
const genderLabels = { 1: 'Female', 2: 'Male', 3: 'Non-binary' };

export default function PersonScreen() {
    const { params: item } = useRoute();
    const navigation = useNavigation();

    const { state, dispatch } = useContext(AppContext);
    const { currentPerson, currentPersonMovies } = state;

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const loadPerson = async () => {
            setLoading(true);

            const [details, movies] = await Promise.all([
                fetchPersonDetails(item.id),
                fetchPersonMovies(item.id),
            ]);

            if (!active) return;

            if (details) dispatch({ type: SET_PERSON_DETAILS, payload: details });
            if (movies?.cast) dispatch({ type: SET_PERSON_MOVIES, payload: movies.cast });

            setLoading(false);
        };

        loadPerson();

        return () => {
            active = false;
        };
    }, [item, dispatch]);

    return (
        <View style={globalStyles.container}>
            <SafeAreaView
                style={[styles.headerContainer, ios ? { marginTop: 0 } : { marginTop: 12 }]}
            >
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={[globalStyles.accentBg, styles.roundedButton]}
                >
                    <ChevronLeftIcon size={28} strokeWidth={2.5} color={theme.textWhite} />
                </TouchableOpacity>
            </SafeAreaView>

            <ScrollView contentContainerStyle={{ paddingBottom: 20, paddingTop: 80 }}>
                {loading ? (
                    <Loading />
                ) : (
                    <View>
                        <View style={styles.imageWrapper}>
                            <Image
                                source={{ uri: image342(currentPerson?.profile_path) || fallbackPersonImage }}
                                style={styles.personImage}
                                resizeMode="cover"
                            />
                        </View>

                        <View style={{ marginTop: 16 }}>
                            <Text style={styles.personName}>{currentPerson?.name}</Text>
                            <Text style={styles.personBirthPlace}>{currentPerson?.place_of_birth}</Text>
                        </View>

                        <View style={styles.infoContainer}>
                            <View style={styles.infoBlock}>
                                <Text style={styles.infoTitle}>Gender</Text>
                                <Text style={styles.infoText}>
                                    {genderLabels[currentPerson?.gender] || 'Not specified'}
                                </Text>
                            </View>
                            <View style={styles.infoBlock}>
                                <Text style={styles.infoTitle}>Birthday</Text>
                                <Text style={styles.infoText}>{currentPerson?.birthday || 'Unknown'}</Text>
                            </View>
                            <View style={styles.infoBlock}>
                                <Text style={styles.infoTitle}>Known for</Text>
                                <Text style={styles.infoText}>{currentPerson?.known_for_department}</Text>
                            </View>
                            <View style={styles.infoBlock}>
                                <Text style={styles.infoTitle}>Popularity</Text>
                                <Text style={styles.infoText}>{currentPerson?.popularity?.toFixed(2)}</Text>
                            </View>
                        </View>

                        <View style={styles.biographyContainer}>
                            <Text style={styles.biographyTitle}>Biography</Text>
                            <Text style={styles.biographyText}>
                                {currentPerson?.biography || 'No biography available.'}
                            </Text>
                        </View>

                        <MovieList title="Movies" hideSeeAll data={currentPersonMovies} />
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    headerContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    roundedButton: {
        borderRadius: 12,
        padding: 8,
    },
    imageWrapper: {
        alignItems: 'center',
        marginTop: 16,
        shadowColor: theme.neutral500,
        shadowRadius: 40,
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 1,
    },
    personImage: {
        height: height * 0.43,
        width: width * 0.74,
        borderRadius: width * 0.37,
        borderWidth: 2,
        borderColor: theme.neutral500,
    },
    personName: {
        fontSize: 28,
        fontWeight: 'bold',
        color: theme.textWhite,
        textAlign: 'center',
    },
    personBirthPlace: {
        fontSize: 16,
        color: theme.neutral500,
        textAlign: 'center',
        marginTop: 4,
    },
    infoContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: '#374151',
        marginHorizontal: 12,
        marginTop: 16,
        padding: 12,
        borderRadius: 24,
    },
    infoBlock: {
        alignItems: 'center',
        paddingHorizontal: 4,
    },
    infoTitle: {
        color: theme.textWhite,
        fontWeight: '600',
        marginBottom: 4,
    },
    infoText: {
        color: theme.neutral500,
        fontSize: 12,
    },
    biographyContainer: {
        marginHorizontal: 16,
        marginTop: 16,
        marginBottom: 16,
    },
    biographyTitle: {
        color: theme.textWhite,
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 4,
    },
    biographyText: {
        color: theme.neutral400,
        lineHeight: 20,
    },
});
