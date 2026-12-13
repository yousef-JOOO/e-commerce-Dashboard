import { configureStore } from "@reduxjs/toolkit";
import usersReducer from './Reducers/usersSlice'

import AuthSlice from "./Reducers/AuthSlice";
export const Store = configureStore({
    reducer:{
        auth:AuthSlice,
        users: usersReducer,
    }
})

