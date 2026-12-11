import React from 'react';import {Redirect} from 'expo-router';import {home,useIdentity} from '../services/session';
export default function Index(){const {session,ready}=useIdentity();if(!ready)return null;return <Redirect href={session?`/${session.role}/${home(session.role)}`:'/user/001'}/>}
