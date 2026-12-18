import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, Image, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../theme';
import { supabase } from '../lib/supabase';
import { AppContext } from '../store';
import { SET_USER, SET_WATCHLIST } from '../store/actions';

export default function LoginScreen() {
    const navigation = useNavigation();
    const { dispatch } = useContext(AppContext);

    const [username, setUsername] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        const name = username.trim();

        if (!name) {
            Alert.alert('Error', 'Please enter a username.');
            return;
        }

        setLoading(true);

        try {
            const { data: user, error } = await supabase
                .from('users')
                .select('*')
                .eq('username', name)
                .single();

            if (error || !user) {
                Alert.alert('User not found', 'Create a profile first.');
                return;
            }

            const { data: watchlist, error: watchlistError } = await supabase
                .from('watchlist')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (watchlistError) {
                console.warn(`Could not load the watchlist: ${watchlistError.message}`);
            }

            dispatch({ type: SET_USER, payload: user });
            dispatch({ type: SET_WATCHLIST, payload: watchlist || [] });

            navigation.replace('Home');
        } catch (error) {
            Alert.alert('Error', 'Something went wrong while signing in.');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.screen}>
            <SafeAreaView style={styles.content}>
                <Image source={require('../assets/logo.png')} style={styles.logo} />

                <Text style={styles.title}>
                    <Text style={styles.titleAccent}>Cine</Text>Flix
                </Text>

                <Text style={styles.label}>Login</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Username"
                    placeholderTextColor={theme.neutral500}
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                />

                <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
                    <Text style={styles.buttonText}>{loading ? 'Checking...' : 'Login'}</Text>
                </TouchableOpacity>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>No account yet? </Text>
                    <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
                        <Text style={styles.footerLink}>Create profile</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: theme.neutral900 },
    content: { flex: 1, justifyContent: 'center', padding: 20 },
    logo: { width: 200, height: 200, alignSelf: 'center', marginBottom: 8 },
    title: {
        fontSize: 40,
        fontWeight: 'bold',
        color: theme.textWhite,
        textAlign: 'center',
        marginBottom: 32,
    },
    titleAccent: { color: theme.accent },
    label: { color: theme.textWhite, fontSize: 24, marginBottom: 10, fontWeight: 'bold' },
    input: {
        backgroundColor: '#374151',
        color: theme.textWhite,
        padding: 15,
        borderRadius: 10,
        marginBottom: 20,
        fontSize: 16,
    },
    button: {
        backgroundColor: theme.accent,
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
    },
    buttonText: { fontSize: 18, fontWeight: 'bold', color: theme.textWhite },
    footer: { marginTop: 20, flexDirection: 'row', justifyContent: 'center' },
    footerText: { color: theme.textWhite },
    footerLink: { color: theme.accent, fontWeight: 'bold' },
});
