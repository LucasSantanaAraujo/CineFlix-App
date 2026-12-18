import 'react-native-gesture-handler';
import 'react-native-reanimated';
import React from 'react';
import { AppProvider } from './store';
import AppNavigation from './navigation/AppNavigation';

export default function App() {
    return (
        <AppProvider>
            <AppNavigation />
        </AppProvider>
    );
}
