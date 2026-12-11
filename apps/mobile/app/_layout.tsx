import React,{useEffect} from 'react';
import {Stack} from 'expo-router';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {StatusBar} from 'expo-status-bar';
import {restore} from '../services/session';
export default function Layout(){useEffect(()=>{void restore()},[]);return <SafeAreaProvider><StatusBar style="dark"/><Stack screenOptions={{headerShown:false,animation:'slide_from_right',contentStyle:{backgroundColor:'#FFFFFF'}}}/></SafeAreaProvider>}
