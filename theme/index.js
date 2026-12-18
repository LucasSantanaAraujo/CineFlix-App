import { StyleSheet } from 'react-native';

export const theme = {
    accent: '#eab308',
    textWhite: '#ffffff',
    neutral300: '#d1d5db',
    neutral400: '#9ca3af',
    neutral500: '#6b7280',
    neutral800: '#1f2937',
    neutral900: '#111827',
};

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.neutral900,
    },
    accentBg: {
        backgroundColor: theme.accent,
    },
    textWhite: {
        color: theme.textWhite,
    },
    textAccent: {
        color: theme.accent,
    },
    flexRow: {
        flexDirection: 'row',
    },
    justifyBetween: {
        justifyContent: 'space-between',
    },
    alignCenter: {
        alignItems: 'center',
    },
    mx4: {
        marginHorizontal: 16,
    },
    mb3: {
        marginBottom: 12,
    },
    mt3: {
        marginTop: 12,
    },
});
