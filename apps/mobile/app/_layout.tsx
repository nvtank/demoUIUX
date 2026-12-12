import 'react-native-gesture-handler';
import React,{useEffect} from 'react';
import {Stack} from 'expo-router';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {useReducedMotion} from 'react-native-reanimated';
import {QueryClientProvider} from '@tanstack/react-query';
import {useFonts,Inter_400Regular,Inter_500Medium,Inter_600SemiBold,Inter_700Bold} from '@expo-google-fonts/inter';
import {StatusBar} from 'expo-status-bar';
import {restore,queries} from '../services/session';

export default function Layout(){
 const [loaded,error]=useFonts({Inter_400Regular,Inter_500Medium,Inter_600SemiBold,Inter_700Bold});
 const reduce=useReducedMotion();
 useEffect(()=>{void restore()},[]);
 if(!loaded&&!error)return null;
 return <GestureHandlerRootView style={{flex:1}}><SafeAreaProvider>
  <QueryClientProvider client={queries}><StatusBar style="dark"/>
   <Stack screenOptions={{headerShown:false,animation:reduce?'none':'slide_from_right',contentStyle:{backgroundColor:'#FFFFFF'}}}/>
  </QueryClientProvider>
 </SafeAreaProvider></GestureHandlerRootView>
}
