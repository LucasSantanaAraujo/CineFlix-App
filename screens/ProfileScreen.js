import React, { useContext, useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    Dimensions,
    ScrollView,
    Alert,
    Platform,
    StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { theme } from '../theme';
import TrendingMovies from '../components/TrendingMovies';
import { AppContext } from '../store';
import { LOGOUT } from '../store/actions';

const { width } = Dimensions.get('window');

// Alert has no implementation in react-native-web, so on the browser the
// confirmation falls back to the window dialog.
const confirmAction = (title, message, confirmLabel, onConfirm) => {
    if (Platform.OS === 'web') {
        if (window.confirm(`${title}\n\n${message}`)) onConfirm();
        return;
    }

    Alert.alert(title, message, [
        { text: 'Cancel', style: 'cancel' },
        { text: confirmLabel, style: 'destructive', onPress: onConfirm },
    ]);
};

export default function ProfileScreen() {
    const navigation = useNavigation();
    const { state, dispatch } = useContext(AppContext);
    const { user, watchlist } = state;

    const [profileImage, setProfileImage] = useState(null);

    const loadProfileImage = useCallback(async () => {
        if (!user?.username) {
            setProfileImage(null);
            return;
        }

        const saved = await AsyncStorage.getItem(`profileImage_${user.username}`);
        setProfileImage(saved || null);
    }, [user]);

    useEffect(() => {
        loadProfileImage();
    }, [loadProfileImage]);

    const handleCameraLaunch = async () => {
        const permission = await ImagePicker.requestCameraPermissionsAsync();

        if (!permission.granted) {
            Alert.alert('Permission needed', 'Camera access was denied.');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (result.canceled) return;

        const imageUri = result.assets[0].uri;
        setProfileImage(imageUri);

        if (user?.username) {
            await AsyncStorage.setItem(`profileImage_${user.username}`, imageUri);
        }
    };

    const handleLogout = () => {
        confirmAction('Logout', 'Are you sure you want to sign out?', 'Sign out', () => {
            dispatch({ type: LOGOUT });

            // Reset the stack so the back gesture cannot return to the session.
            navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        });
    };

    const watchlistData = watchlist.map(item => ({
        id: item.movie_id,
        title: item.title,
        poster_path: item.poster_path,
    }));

    return (
        <ScrollView style={styles.screen}>
            <SafeAreaView style={{ flex: 1 }}>
                <View style={styles.avatarRow}>
                    <View style={styles.avatar}>
                        {profileImage ? (
                            <Image source={{ uri: profileImage }} style={styles.avatarImage} />
                        ) : (
                            <View style={styles.avatarPlaceholder}>
                                <Text style={styles.avatarPlaceholderText}>No photo</Text>
                            </View>
                        )}
                    </View>
                </View>

                <TouchableOpacity onPress={handleCameraLaunch} style={styles.cameraButton}>
                    <Text style={styles.cameraButtonText}>Take photo</Text>
                </TouchableOpacity>

                <Text style={styles.username}>{user?.username || 'Guest'}</Text>

                <View style={styles.watchlistSection}>
                    <Text style={styles.watchlistTitle}>My watchlist ({watchlist.length})</Text>
                    {watchlist.length > 0 ? (
                        <TrendingMovies data={watchlistData} hideTitle />
                    ) : (
                        <Text style={styles.emptyText}>Your list is empty.</Text>
                    )}
                </View>

                <View style={styles.logoutSection}>
                    <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                        <Text style={styles.logoutText}>Logout</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: theme.neutral900 },
    avatarRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 20,
        shadowColor: theme.neutral500,
        shadowRadius: 40,
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 1,
    },
    avatar: {
        alignItems: 'center',
        borderRadius: 999,
        overflow: 'hidden',
        height: width * 0.4,
        width: width * 0.4,
        borderWidth: 2,
        borderColor: theme.neutral500,
        backgroundColor: '#374151',
    },
    avatarImage: { height: '100%', width: '100%' },
    avatarPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    avatarPlaceholderText: { color: theme.neutral500 },
    cameraButton: { alignSelf: 'center', marginTop: 10 },
    cameraButtonText: { color: theme.accent, fontSize: 16 },
    username: {
        fontSize: 30,
        color: theme.textWhite,
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop: 20,
    },
    watchlistSection: { marginTop: 40 },
    watchlistTitle: {
        color: theme.textWhite,
        fontSize: 18,
        marginHorizontal: 20,
        marginBottom: 20,
    },
    emptyText: { color: theme.neutral500, textAlign: 'center', marginTop: 20 },
    logoutSection: { marginTop: 40, marginBottom: 50, paddingHorizontal: 20 },
    logoutButton: {
        backgroundColor: '#ef4444',
        padding: 15,
        borderRadius: 15,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    logoutText: { color: theme.textWhite, fontSize: 18, fontWeight: 'bold' },
});
