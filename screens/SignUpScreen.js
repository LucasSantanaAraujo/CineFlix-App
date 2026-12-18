import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, Image, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../theme';
import { supabase } from '../lib/supabase';

// Postgres error code for a unique constraint violation.
const UNIQUE_VIOLATION = '23505';

export default function SignUpScreen() {
    const navigation = useNavigation();

    const [username, setUsername] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSignUp = async () => {
        const name = username.trim();

        if (!name) {
            Alert.alert('Error', 'Please choose a username.');
            return;
        }

        setLoading(true);

        try {
            const { error } = await supabase
                .from('users')
                .insert([{ username: name }])
                .select();

            if (error) {
                Alert.alert(
                    'Error',
                    error.code === UNIQUE_VIOLATION ? 'That username is taken.' : error.message
                );
                return;
            }

            Alert.alert('Profile created', 'You can log in now.');
            navigation.navigate('Login');
        } catch (error) {
            Alert.alert('Error', 'Something went wrong while creating the profile.');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.screen}>
            <SafeAreaView style={styles.content}>
                <Image source={require('../assets/logo.png')} style={styles.logo} />

                <Text style={styles.brand}>
                    <Text style={styles.brandAccent}>Cine</Text>Flix
                </Text>

                <Text style={styles.title}>Create profile</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Pick a unique username"
                    placeholderTextColor={theme.neutral500}
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                />

                <TouchableOpacity style={styles.button} onPress={handleSignUp} disabled={loading}>
                    <Text style={styles.buttonText}>{loading ? 'Creating...' : 'Create profile'}</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backText}>Back to login</Text>
                </TouchableOpacity>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: theme.neutral900 },
    content: { flex: 1, justifyContent: 'center', padding: 20 },
    logo: { width: 180, height: 180, alignSelf: 'center', marginBottom: 4 },
    brand: {
        fontSize: 32,
        fontWeight: 'bold',
        color: theme.textWhite,
        textAlign: 'center',
        marginBottom: 28,
    },
    brandAccent: { color: theme.accent },
    title: {
        fontSize: 30,
        fontWeight: 'bold',
        color: theme.textWhite,
        textAlign: 'center',
        marginBottom: 30,
    },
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
    backButton: { marginTop: 20 },
    backText: { color: theme.textWhite, textAlign: 'center' },
});
