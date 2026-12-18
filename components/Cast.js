import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { fallbackPersonImage, image185 } from '../api/MovieDB';
import { theme } from '../theme';

const truncate = (value, limit) =>
    value && value.length > limit ? `${value.slice(0, limit)}...` : value;

export default function Cast({ cast = [], navigation }) {
    return (
        <View style={styles.wrapper}>
            <Text style={styles.title}>Top Cast</Text>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {cast.map(person => (
                    <TouchableOpacity
                        key={person.credit_id || person.id}
                        style={styles.personContainer}
                        onPress={() => navigation.navigate('Person', person)}
                    >
                        <View style={styles.imageWrapper}>
                            <Image
                                source={{ uri: image185(person.profile_path) || fallbackPersonImage }}
                                style={styles.personImage}
                            />
                        </View>
                        <Text style={styles.characterName}>{truncate(person.character, 10)}</Text>
                        <Text style={styles.personName}>{truncate(person.original_name, 10)}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        marginVertical: 16,
    },
    scrollContent: {
        paddingHorizontal: 16,
    },
    title: {
        color: theme.textWhite,
        fontSize: 18,
        marginBottom: 12,
        marginHorizontal: 4,
        fontWeight: '600',
    },
    personContainer: {
        marginRight: 16,
        alignItems: 'center',
    },
    imageWrapper: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 1,
        borderColor: theme.neutral500,
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
    },
    personImage: {
        width: 80,
        height: 80,
        borderRadius: 40,
    },
    characterName: {
        color: theme.textWhite,
        fontSize: 12,
        marginTop: 4,
        textAlign: 'center',
    },
    personName: {
        color: theme.neutral400,
        fontSize: 12,
        marginTop: 2,
        textAlign: 'center',
    },
});
